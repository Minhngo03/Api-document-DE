const fs=require('fs'),path=require('path');
const {normalizePostman}=require('./sync-engine.cjs');
const root=__dirname;
const sources=[
 {slug:'goal',name:'Goal',file:'Base Goal - Public APIs.postman_collection.json'},
 {slug:'request',name:'Request',file:'Request Public API.postman_collection.json'},
 {slug:'workflow',name:'Workflow',file:'Workflow Public API.postman_collection.json'},
 {slug:'meeting',name:'Meeting',file:'Meeting Public API.postman_collection.json'},
 {slug:'office',name:'Office',file:'Base office.postman_collection.json'},
 {slug:'inside',name:'Inside',file:'API Base inside.postman_collection.json'},
 {slug:'sign',name:'Sign',file:'SIGN API.postman_collection.json'},
 {slug:'ehiring',name:'E-Hiring',file:'Base E-Hiring v2.postman_collection.json'},
 {slug:'square',name:'Square',file:'Square Public API.postman_collection.json'},
 {slug:'booking',name:'Booking',file:'Base Booking.postman_collection.json'},
 {slug:'hrm',name:'HRM',file:'HRM public.postman_collection.json'}
];
const template=fs.readFileSync(path.join(root,'dist/account-v1.js'),'utf8');
for(const source of sources){
 const input=JSON.parse(fs.readFileSync(path.join('C:/Users/Admin/Downloads',source.file),'utf8').replace(/^\uFEFF/,''));
 const requests=normalizePostman(input).map((r,i)=>({...r,id:source.slug+'-'+(i+1),group:r.groupPath.join(' / '),fields:r.fields.map(f=>({...f,value:f.value.replaceAll('{{access_token}}','{{'+source.slug+'_access_token}}')})),headers:r.headers.map(h=>({...h,value:h.value.replaceAll('{{access_token}}','{{'+source.slug+'_access_token}}')})),responseCount:r.examples.length}));
 const renderer=template.replaceAll('account',source.slug).replaceAll('Account',source.name).replaceAll('ACCOUNT',source.name.toUpperCase()).replaceAll('Base '+source.name+' Public API.postman_collection.json',source.file).replace('<h1>${safe(r.name)}</h1>','<h1>${safe(r.name)}</h1><p class="lead">${safe(r.group)}</p>');
 fs.writeFileSync(path.join(root,'dist',source.slug+'-v1.json'),JSON.stringify({name:input.info.name,requests},null,2));
 fs.writeFileSync(path.join(root,'dist',source.slug+'-v1.js'),renderer);
 console.log(JSON.stringify({collection:source.name,count:requests.length,groups:[...new Set(requests.map(r=>r.group))]}));
}
