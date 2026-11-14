const fs=require('fs'),path=require('path');
const source=JSON.parse(fs.readFileSync('C:/Users/Admin/.codex/attachments/b6d5763c-7b53-4048-84f4-c273fe924573/Pasted text.txt','utf8').replace(/^\uFEFF/,''));
function clean(n){return {name:n.name,slug:n.slug,children:(n.children||[]).map(clean),docs:(n.docs||[]).map(d=>({id:d.id,name:d.name,slug:d.slug})),apis:(n.apis||[]).map(a=>({id:a.id,name:a.name,slug:a.slug,method:String(a.method||'').toUpperCase(),deprecated:!!a.deprecated}))}}
const collections=source.nav.flatMap(s=>(s.children||[]).filter(n=>!['project','bpm','asset'].includes(n.slug.toLowerCase())).map(n=>({...clean(n),group:s.name})));
fs.writeFileSync(path.join(__dirname,'dist/rework-v3.json'),JSON.stringify({source:'Rework navigation JSON supplied by user',collections},null,2));
function count(n,k){return n[k].length+n.children.reduce((s,c)=>s+count(c,k),0)}
console.log(JSON.stringify(collections.map(n=>({name:n.name,apis:count(n,'apis'),docs:count(n,'docs')}))));
