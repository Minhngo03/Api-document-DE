const fs = require('fs');
const path = require('path');
const source = JSON.parse(fs.readFileSync('C:/Users/Admin/Downloads/BPM - Dataset 3 (1).0 postman_collection','utf8').replace(/^\uFEFF/,''));
const bpm = source.item.find(i=>i.name==='BPM');
const requests=[];
function walk(items,group=''){for(const i of items||[]){if(i.item)walk(i.item,i.name);else if(i.request){requests.push({id:String(requests.length+1),name:i.name,group,method:i.request.method,url:typeof i.request.url==='string'?i.request.url:i.request.url.raw,description:i.request.description||'',body:i.request.body?.raw||'',headers:(i.request.header||[]).map(h=>({key:h.key,value:/token|password|secret|authorization/i.test(h.key)?`{{${/password/i.test(h.key)?'api_password':'api_token'}}}`:h.value,disabled:!!h.disabled}))});}}}
walk(bpm.item);
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','catalog.json'),JSON.stringify({name:'BPM · Public API',source:'BPM - Dataset 3 (1).0 postman_collection',requests},null,2));
console.log(`Exported ${requests.length} BPM requests; credentials replaced by variables.`);
