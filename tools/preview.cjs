const http=require('http'),fs=require('fs'),path=require('path');
const {createEngine}=require('./sync-engine.cjs');
const root=path.join(__dirname,'dist'),engine=createEngine(__dirname);
function reply(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
const server=http.createServer(async(req,res)=>{try{
 const base='http://'+req.headers.host,pathname=decodeURIComponent(new URL(req.url,base).pathname);
 if(pathname.startsWith('/api/sync/')){
  if(req.method==='GET'&&pathname==='/api/sync/status')return reply(res,200,engine.status());
  if(req.method==='GET'&&pathname==='/api/sync/catalogs')return reply(res,200,engine.catalogs());
  if(req.method!=='POST')return reply(res,405,{error:'Method not allowed'});
  if(req.headers.origin&&req.headers.origin!==base)return reply(res,403,{error:'Cross-origin writes are not allowed'});
  if(!String(req.headers['content-type']||'').startsWith('application/json'))return reply(res,415,{error:'JSON required'});
  let body='';for await(const chunk of req){body+=chunk;if(body.length>10000)return reply(res,413,{error:'Request too large'})}const data=body?JSON.parse(body):{};
  if(pathname==='/api/sync/settings')return reply(res,200,engine.configure(data));
  if(pathname==='/api/sync/run'){if(data.id==='all'){engine.runAll().catch(()=>{});return reply(res,202,{started:true})}if(!engine.status().sources.some(s=>s.id===data.id))return reply(res,400,{error:'Unknown source'});engine.run(data.id).catch(()=>{});return reply(res,202,{started:true})}
  return reply(res,404,{error:'Not found'});
 }
 if(!['GET','HEAD'].includes(req.method))return reply(res,405,{error:'Method not allowed'});
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return}res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','json':'application/json; charset=utf-8','css':'text/css; charset=utf-8'})[path.extname(file).slice(1)]||'application/octet-stream');res.setHeader('Cache-Control','no-cache');res.end(req.method==='HEAD'?undefined:data)})
 }catch(e){reply(res,400,{error:e.message})}});
server.listen(Number(process.env.PORT||4180),'127.0.0.1',()=>console.log('BPM API Explorer: http://localhost:'+(process.env.PORT||4180)));
process.on('SIGINT',()=>{engine.stop();server.close(()=>process.exit(0))});
