// Renders every collection listed in collections/index.json (produced by `node import.cjs`).
// Replaces the per-collection copies (account-v1.js, wework-v1.js, ...).
(()=>{
 const el=s=>document.querySelector(s),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const SELECTED='imported-collections';
 let collections=[],active=null,tab='overview';const expanded=new Set();
 const q=()=>el('#search').value.trim().toLowerCase();
 const find=id=>{for(const c of collections){const r=c.requests.find(r=>r.id===id);if(r)return {c,r}}return null};
 const haystack=(c,r)=>[c.slug,c.name,r.name,r.groupPath.join(' '),r.url,r.description,...r.fields.map(f=>f.key+' '+f.description),...r.query.map(f=>f.key+' '+f.description)].join(' ').toLowerCase();

 function section(c,search){
  const rows=c.requests.filter(r=>!search||haystack(c,r).includes(search));
  const open=expanded.has(c.slug)||!!search;
  const tree=ApiNavTree.render(rows,{namespace:c.slug+'-v'+c.version,attribute:'data-imported-open',active,search:!!search});
  return {rows,html:`<section class="api-collection" id="${safe(c.slug)}-v1-collection" data-imported="${safe(c.slug)}"><button class="collection-toggle" data-imported-toggle="${safe(c.slug)}" aria-expanded="${open}" aria-controls="${safe(c.slug)}-requests"><span class="collection-icon">▧</span><span class="collection-title">${safe(c.name)}<span>API Base ${safe(c.version)} · Imported collection</span></span><span class="collection-count">${rows.length}</span><span class="collection-chevron">${open?'⌄':'›'}</span></button><div class="collection-children" id="${safe(c.slug)}-requests" ${open?'':'hidden'}>${tree||'<p class="collection-empty">No matching API.</p>'}</div></section>`};
 }
 function render(){
  if(!collections.length)return;const search=q();
  // Walk backwards so 'afterbegin' inserts keep the index.json order.
  for(const c of [...collections].reverse()){
   const root=el(c.version==='3.0'?'#api-v3-collections':'#api-v1-collections');if(!root)continue;
   const old=root.querySelector(`[data-imported="${CSS.escape(c.slug)}"]`)||root.querySelector(`[data-v1-open="${CSS.escape(c.name)}"]`)?.closest('section');
   const {rows,html}=section(c,search);
   if(old)old.outerHTML=html;else if(rows.length)root.insertAdjacentHTML('afterbegin',html);
  }
 }

 const quote=s=>"'"+String(s).replace(/'/g,"'\\''")+"'";
 function curl(r){
  const parts=[`curl --request ${r.method} ${quote(r.url)}`];
  for(const h of r.headers)if(!h.disabled&&!/content-type/i.test(h.key))parts.push('--header '+quote(h.key+': '+h.value));
  if(r.bodyMode==='urlencoded'&&r.fields.some(f=>!f.disabled))parts.push("--header 'Content-Type: application/x-www-form-urlencoded'");
  if(r.bodyMode==='raw'){const contentType=r.headers.find(h=>!h.disabled&&/content-type/i.test(h.key))?.value||'application/json';parts.push('--header '+quote('Content-Type: '+contentType));parts.push('--data-raw '+quote(r.raw||''))}
  for(const f of r.fields.filter(f=>!f.disabled)){const flag=r.bodyMode==='formdata'?(f.type==='file'?'--form':'--form-string'):'--data-urlencode';parts.push(flag+' '+quote(f.key+'='+(f.type==='file'?'@':'')+f.value))}
  return parts.join(' \\\n  ');
 }
 function table(fields){return `<table><thead><tr><th>PARAMETER</th><th>TYPE</th><th>EXAMPLE</th><th>DESCRIPTION</th></tr></thead><tbody>${fields.map(f=>`<tr><td><code>${safe(f.key)}</code>${f.disabled?' (disabled)':''}</td><td>${safe(f.type||'text')}</td><td><code>${safe(f.value)}</code></td><td>${safe(f.description||'Not specified in collection')}</td></tr>`).join('')}</tbody></table>`}

 function detail(id,newTab='overview'){
  const hit=find(id);if(!hit)return;const {c,r}=hit;active=id;tab=newTab;expanded.add(c.slug);
  document.dispatchEvent(new CustomEvent('api-collection-selected',{detail:SELECTED}));
  el('header > div').innerHTML=`Developer portal <span>/</span> API Base ${safe(c.version)} <span>/</span> ${safe(c.name)} <span>/</span> <strong id="crumb">${safe(r.name)}</strong>`;
  const fields=r.fields,query=r.query,examples=r.examples||[];let content='',copyText='';
  if(tab==='overview'){
   content=`<p class="description">${safe(r.description||'Imported from '+c.source+'.')}</p>`;
   if(c.description)content+=`<details class="note collection-guide"><summary><strong>Hướng dẫn chung của bộ ${safe(c.name)}</strong></summary><pre style="white-space:pre-wrap">${safe(c.description)}</pre></details>`;
   if(query.length)content+='<h3>Query parameters</h3>'+table(query);
   if(fields.length)content+=`<h3>Request body — ${r.bodyMode==='formdata'?'multipart/form-data':'application/x-www-form-urlencoded'}</h3>${table(fields)}`;
   else if(r.bodyMode==='raw'&&r.raw)content+='<h3>Raw request body</h3><pre>'+safe(r.raw)+'</pre>';
   else content+='<p class="description">No request body fields in the collection.</p>';
   if(r.auth&&r.auth.type!=='noauth')content+='<h3>Authentication</h3><pre>'+safe(JSON.stringify(r.auth,null,2))+'</pre>';
   content+=`<div class="note">Parameter descriptions follow the collection. Required fields are only identified where the source explicitly says required. ${examples.length?'Saved response examples are available in Responses.':'No response examples are provided.'}</div>`;
  }else if(tab==='test'){
   content='<div id="imported-test"><p class="description">Đang tải kết quả test…</p></div>';
  }else if(tab==='responses'){
   content=examples.length?examples.map(e=>`<h3>${safe(e.name||e.status||'Example')} ${safe(e.code||'')}</h3><pre>${safe(e.body||'')}</pre>`).join(''):'<p class="description">No saved response examples in the collection.</p>';
  }else{
   copyText=tab==='curl'?curl(r):r.bodyMode==='raw'?r.raw||'':fields.filter(f=>!f.disabled).map(f=>f.key+'='+f.value).join('\n')||'// No request body. See Query parameters in Documentation.';
   content=`<p class="description">${tab==='curl'?`Replace {{domain}}, {{${safe(c.slug)}_access_token}} and other placeholders before running.`:'Request body from the original collection. Query parameters are documented separately.'}</p><div class="code-head"><span>${tab==='curl'?'cURL':safe(r.bodyMode||'none')}</span><button id="imported-copy">Copy</button></div><pre>${safe(copyText)}</pre>`;
  }
  const lead=r.groupPath.length?`<p class="lead">${safe(r.groupPath.join(' / '))}</p>`:'';
  el('#main').innerHTML=`<button class="back" data-home>← Tổng quan API</button><div class="eyebrow">API BASE ${safe(c.version)} · ${safe(c.name.toUpperCase())}</div><h1>${safe(r.name)}</h1>${lead}<div class="endpoint"><span class="method">${safe(r.method)}</span><code>${safe(r.url)}</code></div><div class="tabs">${[['overview','Documentation'],['body','Request body'],['curl','cURL'],['responses','Responses']].map(([k,n])=>`<button data-imported-tab="${k}" class="${tab===k?'active':''}">${n}</button>`).join('')}</div>${content}`;
  const copy=el('#imported-copy');if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(copyText);copy.textContent='Copied'}catch{copy.textContent='Copy unavailable'}};
  el('#nav').querySelectorAll('.active').forEach(n=>n.classList.remove('active'));render();history.replaceState(null,'','#'+id);window.scrollTo(0,0);
 }

 // Results written by `node test-apis.cjs` into dist/test-results/<slug>.json
 const testCache=new Map();
 function loadTest(c,r){
  const box=()=>el('#imported-test');
  const cmd=`node test-apis.cjs ${c.slug} --only ${r.id}`;
  if(!testCache.has(c.slug))testCache.set(c.slug,fetch('test-results/'+c.slug+'.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).catch(()=>null));
  testCache.get(c.slug).then(store=>{
   testCache.delete(c.slug);
   if(!box()||active!==r.id||tab!=='test')return;
   const t=store?.results?.[r.id];
   if(!t){box().innerHTML=`<p class="description">Chưa test API này.</p><div class="code-head"><span>Chạy trong thư mục project</span></div><pre>${safe(cmd)}</pre>`;return}
   const when=t.ranAt?new Date(t.ranAt).toLocaleString():'';
   if(t.skipped){box().innerHTML=`<div class="note"><strong>Bỏ qua</strong> (${safe(when)}): ${safe(t.skipped)}</div><pre>${safe(cmd)}</pre>`;return}
   const head=`${t.ok?'✓ Thành công':'✗ Lỗi'} · HTTP ${safe(t.status??'—')} · code ${safe(t.apiCode??'—')} · ${safe(t.ms)} ms · ${safe(when)}`;
   box().innerHTML=`<div class="note"><strong>${head}</strong>${t.message?`<p>${safe(t.message)}</p>`:''}${t.error?`<p>${safe(t.error)}</p>`:''}</div>`+
    (t.request?`<div class="endpoint"><span class="method">${safe(t.request.method)}</span><code>${safe(t.request.url)}</code></div>`:'')+
    (t.body!==undefined?`<div class="code-head"><span>Response${t.truncated?' (đã cắt bớt)':''}</span><button id="imported-test-copy">Copy</button></div><pre>${safe(t.body)}</pre>`:'')+
    `<p class="description">Chạy lại: <code>${safe(cmd)}</code></p>`;
   const b=el('#imported-test-copy');if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(t.body);b.textContent='Copied'}catch{b.textContent='Copy unavailable'}};
  });
 }

 document.addEventListener('api-nav-rendered',render);document.addEventListener('api-v1-rendered',render);el('#search').addEventListener('input',render);
 document.addEventListener('api-collection-selected',e=>{if(e.detail!==SELECTED){active=null;render()}});
 document.addEventListener('click',e=>{
  const toggle=e.target.closest('[data-imported-toggle]');
  if(toggle){const slug=toggle.dataset.importedToggle;if(expanded.has(slug))expanded.delete(slug);else expanded.add(slug);render();el(`[data-imported-toggle="${CSS.escape(slug)}"]`)?.focus()}
  const item=e.target.closest('[data-imported-open]');if(item)detail(item.dataset.importedOpen);
  const t=e.target.closest('[data-imported-tab]');if(t&&active)detail(active,t.dataset.importedTab);
  if(e.target.closest('[data-home],[data-open],[data-project-open],[data-asset-open],[data-v1-open],[data-rework-item],[data-rework-open],[data-synced-item]')){active=null;render()}
 });

 const initial=location.hash.slice(1);
 fetch('collections/index.json').then(r=>{if(!r.ok)throw Error('Unable to load collections/index.json');return r.json()})
  .then(index=>Promise.all(index.collections.map(m=>fetch(m.file).then(r=>{if(!r.ok)throw Error('Unable to load '+m.file);return r.json()}).then(d=>({...m,source:d.source,description:d.description||'',requests:d.requests})).catch(err=>{console.error(err);return null}))))
  .then(list=>{collections=list.filter(Boolean);render();if(find(initial))detail(initial)})
  .catch(console.error);
})();
