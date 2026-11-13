const fs=require('fs'),path=require('path'),crypto=require('crypto');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const desc=v=>typeof v==='string'?v:v?.content||'';
const isSecret=k=>/token|password|secret|authorization|api[-_]?key|cookie|sessid|sessionid|savelogin|(?:^|_)otp(?:$|_)|session_?(?:token|key|secret)/i.test(k);
const safeUrl=value=>sanitize(value).replace(/([?&](?:access_token(?:_v2)?|token|password|api_key|api_token)=)[^&#]*/gi,'$1{{access_token}}');
function sanitize(value){if(typeof value==='string'){if(/^\s*[\[{]/.test(value)){try{return JSON.stringify(sanitize(JSON.parse(value)),null,2)}catch{}}return value.replace(/(?:appbi_pat_[\w.-]+|79[-~][A-Za-z0-9_-]{30,})/g,'{{access_token}}')}if(Array.isArray(value))return value.map(sanitize);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,/^(?:access_token(?:_v2)?|password|api_password|api_token|secret|authorization)$/i.test(k)?'{{access_token}}':sanitize(v)]));return value}
function safeAuth(auth){if(!auth)return null;return {type:auth.type,parameters:(auth[auth.type]||[]).map(p=>({key:p.key,value:'{{credential}}'}))}}
function legacyPostman(c){
 if(!Array.isArray(c?.requests))return c;
 const lookup=new Map(c.requests.map(r=>[String(r.id),r]));
 function request(r){const mode=r.dataMode==='params'?'formdata':r.dataMode||'none';return {name:r.name,id:r.id,request:{method:r.method,url:r.url,description:r.description,header:r.headerData||[],body:{mode,raw:r.rawModeData||'',urlencoded:mode==='urlencoded'?r.data:undefined,formdata:mode==='formdata'?r.data:undefined}}}}
 const assigned=new Set();
 function folder(f){const ids=f.order||f.requests||[];const item=ids.map(id=>{const r=lookup.get(String(typeof id==='object'?id.id:id));if(!r)return null;assigned.add(String(r.id));return request(r)}).filter(Boolean);return {name:f.name,item:[...(f.folders||[]).map(folder),...item]}}
 const folders=(c.folders||[]).map(folder);return {...c,item:[...folders,...c.requests.filter(r=>!assigned.has(String(r.id))).map(request)]};
}
function normalizePostman(input){
 let c=legacyPostman(input?.collection||input?.data?.collection||input?.data||input);
 if(!Array.isArray(c?.item))throw Error('Source did not provide a Postman v2 collection; existing data retained.');
 const entries=[];
 function walk(items,trail=[]){for(const i of items){if(i.item){walk(i.item,[...trail,i.name]);continue}if(!i.request)continue;const r=i.request,mode=r.body?.mode||'none';if(!r.method||!r.url)throw Error('Incomplete request in collection');
 const fields=(r.body?.urlencoded||r.body?.formdata||[]).filter(f=>f.key).map(f=>({key:f.key,type:f.type||'text',value:/token|password|secret|authorization|api[-_]?key|cookie|sessid|sessionid|savelogin|(?:^|_)otp(?:$|_)|session_?(?:token|key|secret)/i.test(f.key)?'{{access_token}}':f.type==='file'?'{{file_path}}':sanitize(f.value||''),description:desc(f.description),disabled:!!f.disabled}));
 const url=typeof r.url==='string'?r.url:r.url.raw||((r.url.protocol||'https')+'://'+(r.url.host||[]).join('.')+'/'+(r.url.path||[]).join('/'));
 const key=String(i.id||i._postman_id||crypto.createHash('sha256').update(JSON.stringify([trail,i.name,r.method,url])).digest('hex').slice(0,20));
 const query=(r.url?.query||[]).filter(q=>q.key).map(q=>({key:q.key,value:isSecret(q.key)?'{{access_token}}':sanitize(q.value||''),description:desc(q.description),disabled:!!q.disabled}));
 entries.push({id:key,name:i.name,groupPath:trail,method:r.method.toUpperCase(),url:safeUrl(url),query,description:sanitize(desc(r.description)),bodyMode:mode,fields,raw:sanitize(r.body?.raw||''),headers:(r.header||[]).filter(h=>h.key).map(h=>({key:h.key,value:isSecret(h.key)?'{{access_token}}':sanitize(h.value||''),disabled:!!h.disabled})),auth:safeAuth(r.auth||c.auth),examples:sanitize((i.response||[]).map(e=>({name:e.name,status:e.status,code:e.code,body:e.body||''}))),source:'postman'});
 }}walk(c.item);if(!entries.length)throw Error('Collection is empty; existing data retained.');return entries;
}
function reworkProducts(nav){if(!Array.isArray(nav))throw Error('Invalid Rework navigation response');return nav.flatMap(s=>(s.children||[]).map(p=>({...p,group:s.name})))}
function flattenRework(n,trail=[]){return [...(n.docs||[]).map(d=>({...d,kind:'doc',groupPath:trail})),...(n.apis||[]).map(a=>({...a,kind:'api',groupPath:trail})),...(n.children||[]).flatMap(c=>flattenRework(c,[...trail,c.name]))]}
function normalizeRework(item,payload){
 if(item.kind==='doc'){if(!payload?.doc||payload.doc.content===undefined)throw Error('Incomplete guide: '+item.name);return {id:item.id,name:payload.doc.name||item.name,groupPath:item.groupPath,method:'DOC',url:'',description:sanitize(payload.doc.overview||''),content:sanitize(payload.doc.content),source:'rework',kind:'doc'}}
 const e=payload?.endpoint;if(!e||!e.path||!e.method||!e.spec)throw Error('Incomplete endpoint: '+item.name);
 const spec=e.spec,document=payload.document||{},server=(spec.servers||document.servers||[])[0]?.url||'';
 return {id:item.id,name:e.name||item.name,groupPath:item.groupPath,method:e.method.toUpperCase(),url:server+e.path,description:sanitize(e.overview||spec.description||''),content:sanitize(e.content||''),spec:sanitize(spec),components:sanitize(document.components||{}),auth:sanitize(spec.security??document.security??null),securitySchemes:sanitize(document.components?.securitySchemes||spec.components?.securitySchemes||{}),deprecated:!!e.deprecated,source:'rework',kind:'api'};
}
async function readJson(url,options={}){const res=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(20000),headers:{Accept:'application/json',...options.headers}});if(!res.ok)throw Error(`Source returned HTTP ${res.status}`);const body=await res.text();if(body.length>15000000)throw Error('Source exceeds size limit');try{return JSON.parse(body)}catch{throw Error('Source did not return JSON')}}
async function readPostman(url){
 // Let the published documenter load its own collection endpoint; never guess collection IDs.
 let chromium;try{({chromium}=require('playwright'))}catch{try{({chromium}=require('./node_modules/playwright'))}catch{try{({chromium}=require('../appbi-ai/frontend/node_modules/playwright'))}catch{throw Error('Playwright is required to sync Postman documentation')}}}
 const browser=await chromium.launch({headless:true});
 try{const page=await browser.newPage();let found=null;const pending=new Set();
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(!['https:','data:','blob:'].includes(u.protocol))return route.abort();if(u.protocol==='https:'&&!['documenter.getpostman.com','www.postman.com','postman.com','api.postman.com','static.postman.com','cdn.postman.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return route.abort();route.continue()});
 page.on('response',res=>{if(found||!res.ok()||!res.headers()['content-type']?.includes('json'))return;const task=(async()=>{try{const data=await res.json();const candidates=[data,data.collection,data.data,data.data?.collection];for(const candidate of candidates){try{const entries=normalizePostman(candidate);if(!found)found=entries;break}catch{}}}catch{}})();pending.add(task);task.finally(()=>pending.delete(task))});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 const deadline=Date.now()+12000;while(!found&&Date.now()<deadline)await new Promise(r=>setTimeout(r,250));await Promise.allSettled([...pending]);if(!found)throw Error('Published page loaded but no supported collection JSON was exposed; existing data retained.');return found;
 }finally{await browser.close()}
}
function atomic(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});const temp=file+'.tmp';fs.writeFileSync(temp,JSON.stringify(data,null,2));fs.renameSync(temp,file)}
function changes(previous,next){const old=new Map((previous||[]).map(c=>[c.key,c]));let added=0,changed=0,removed=0;for(const c of next){const before=new Map((old.get(c.key)?.entries||[]).map(e=>[e.id,e]));for(const e of c.entries){if(!before.has(e.id))added++;else if(JSON.stringify(before.get(e.id))!==JSON.stringify(e))changed++;before.delete(e.id)}removed+=before.size;old.delete(c.key)}for(const c of old.values())removed+=(c.entries||[]).length;return {added,changed,removed}}
function createEngine(root,{readJsonFn=readJson,readPostmanFn=readPostman,storeDir=path.join(root,'data','source-sync')}={}){
 const stateFile=path.join(storeDir,'state.json'),dataDir=path.join(storeDir,'catalogs');fs.mkdirSync(dataDir,{recursive:true});
 const urls=json(path.join(root,'dist','base-v1.json')).collections;
 const sourceMap=new Map();for(const c of urls){if(!c.url.startsWith('https://documenter.getpostman.com/view/'))continue;const url=new URL(c.url);url.hash='';const id='postman-'+url.pathname.split('/').pop();if(!sourceMap.has(id))sourceMap.set(id,{id,name:c.name,type:'postman',url:url.href,version:'1.0',products:[]});sourceMap.get(id).products.push(c.name)}
 const sources=[{id:'rework',name:'Rework · API Base 3.0',type:'rework',url:'https://apidocs.rework.com',version:'3.0'},...sourceMap.values()];
 const manual=[{name:'BPM',reason:'File import only; excluded from source sync.'},{name:'Asset (3.0)',reason:'Word document import; no source documentation URL configured.'},{name:'CRM (1.0)',reason:'Different documentation host; no compatible sync adapter configured.'}];
 let state=fs.existsSync(stateFile)?json(stateFile):{scheduleHours:24,autoEnabled:true,sources:{}};
 for(const s of Object.values(state.sources))if(s.status==='running')s.status='interrupted';
 const jobs=new Map();let stopped=false;
 const save=()=>atomic(stateFile,state);
 function catalogFile(id){return path.join(dataDir,id+'.json')}
 function catalogs(){return sources.flatMap(s=>fs.existsSync(catalogFile(s.id))?json(catalogFile(s.id)):[])}
 function status(){return {autoEnabled:state.autoEnabled,scheduleHours:state.scheduleHours,serverRequired:true,manual,sources:sources.map(s=>({...s,...state.sources[s.id],running:jobs.has(s.id)}))}}
 async function run(id){if(jobs.has(id))return jobs.get(id);const source=sources.find(s=>s.id===id);if(!source)throw Error('Unknown source');
 const task=(async()=>{state.sources[id]={...state.sources[id],status:'running',lastAttempt:new Date().toISOString(),error:null};save();try{let next;
 if(source.type==='postman'){const entries=await readPostmanFn(source.url);if(!Array.isArray(entries)||!entries.length)throw Error('No requests returned');const shared=source.products.length>1;next=[{key:source.id,sourceId:id,name:shared?source.products.join(' / '):source.name,aliases:source.products,version:'1.0',entries}];}
 else {const nav=await readJsonFn(source.url+'/api/dev/nav',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});const products=reworkProducts(nav.nav).filter(p=>p.slug!=='bpm'&&p.slug!=='asset');if(!products.length)throw Error('Empty navigation; existing data retained');next=[];
 for(const p of products){const items=flattenRework(p),entries=[];if(!items.length)continue;for(let off=0;off<items.length;off+=3){const batch=await Promise.all(items.slice(off,off+3).map(async item=>normalizeRework(item,await readJsonFn(source.url+'/api/dev/'+(item.kind==='doc'?'doc/':'endpoint/')+encodeURIComponent(item.slug||item.id),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}))));entries.push(...batch);state.sources[id].progress=`${p.name}: ${Math.min(off+3,items.length)}/${items.length}`;}next.push({key:'rework-'+p.slug,sourceId:id,name:p.name,aliases:[p.name],version:'3.0',entries});}}
 const previous=fs.existsSync(catalogFile(id))?json(catalogFile(id)):[];const diff=changes(previous,next);
 if(previous.length){const backup=path.join(storeDir,'backups',id+'-'+Date.now()+'.json');atomic(backup,previous)}
 atomic(catalogFile(id),next);state.sources[id]={...state.sources[id],status:'success',lastSuccess:new Date().toISOString(),error:null,progress:null,count:next.reduce((s,c)=>s+c.entries.length,0),changes:diff};save();return state.sources[id];
 }catch(e){state.sources[id]={...state.sources[id],status:'error',error:String(e.message||e).slice(0,600),progress:null};save();return state.sources[id]}})();jobs.set(id,task);try{return await task}finally{jobs.delete(id)}}
 let batchRunning=false;
 async function runAll(){if(batchRunning)return;batchRunning=true;try{for(const s of sources){if(stopped)break;await run(s.id)}}finally{batchRunning=false}}
 const timer=setInterval(()=>{if(!state.autoEnabled||batchRunning||stopped)return;const cutoff=Date.now()-state.scheduleHours*3600000;const due=sources.filter(s=>{const a=state.sources[s.id]?.lastAttempt;return !a||Date.parse(a)<cutoff});if(!due.length)return;batchRunning=true;(async()=>{try{for(const s of due){if(stopped)break;await run(s.id)}}finally{batchRunning=false}})().catch(()=>{})},60000);timer.unref();save();
 return {status,catalogs,run,runAll,configure(input){if(typeof input.autoEnabled==='boolean')state.autoEnabled=input.autoEnabled;if(input.scheduleHours!==undefined){if(![1,6,12,24].includes(input.scheduleHours))throw Error('Invalid schedule');state.scheduleHours=input.scheduleHours}save();return status()},stop(){stopped=true;clearInterval(timer)}};
}
module.exports={createEngine,normalizePostman,normalizeRework,changes,sanitize};
