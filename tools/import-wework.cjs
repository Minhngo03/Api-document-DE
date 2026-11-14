const fs=require('fs'),path=require('path');
const root=__dirname;
const c=JSON.parse(fs.readFileSync('C:/Users/Admin/Downloads/Wework Public API.postman_collection.json','utf8').replace(/^\uFEFF/,''));
const sensitive=k=>/token|password|secret|authorization|api[-_]?key/i.test(k);
const requests=[];
function text(v){return typeof v==='string'?v:v?.content||''}
function walk(items,groups=[]){for(const i of items||[]){if(i.item)walk(i.item,[...groups,i.name]);else if(i.request){const r=i.request;requests.push({id:'wework-'+(requests.length+1),name:i.name,group:groups.join(' / '),method:r.method,url:typeof r.url==='string'?r.url:r.url.raw,description:text(r.description),bodyMode:r.body?.mode||'none',fields:(r.body?.urlencoded||r.body?.formdata||[]).filter(f=>f.key).map(f=>({key:f.key,type:f.type||'text',value:sensitive(f.key)?'{{wework_access_token}}':f.type==='file'?'{{file_path}}':f.value||'',description:text(f.description),disabled:!!f.disabled})),headers:(r.header||[]).map(h=>({key:h.key,value:sensitive(h.key)?'{{wework_access_token}}':h.value,disabled:!!h.disabled})),responseCount:(i.response||[]).length})}}}
walk(c.item);
fs.writeFileSync(path.join(root,'dist/wework-v1.json'),JSON.stringify({name:c.info.name,requests},null,2));
// Reuse the tested imported-collection renderer with independent selectors and state.
const renderer=fs.readFileSync(path.join(root,'dist/account-v1.js'),'utf8')
 .replaceAll('account','wework').replaceAll('Account','Wework')
 .replace("['wework',r.name,r.url,r.description", "['wework',r.name,r.group,r.url,r.description")
 .replace('<h1>${safe(r.name)}</h1>', '<h1>${safe(r.name)}</h1><p class="lead">${safe(r.group)}</p>');
fs.writeFileSync(path.join(root,'dist/wework-v1.js'),renderer);
console.log(JSON.stringify({requests:requests.length,groups:[...new Set(requests.map(r=>r.group))]}));
