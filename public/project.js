(()=>{
 let docs=[],expanded=false,active=null;
 const el=s=>document.querySelector(s);
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sections=[['Project','project-'],['Tasklist','tasklist-'],['Task / Subtask','task-']];
 function renderNav(){
  const nav=el('#api-v3-collections');if(!nav)return;
  el('#project-collection')?.remove();
  const q=el('#search').value.trim().toLowerCase();
  const rows=docs.filter(r=>[r.name,r.path,r.description,JSON.stringify(r.params),'project'].join(' ').toLowerCase().includes(q));
  const open=expanded||!!q;
  const tree=ApiNavTree.render(rows.map(r=>({...r,groupPath:[sections.find(([,prefix])=>r.id.startsWith(prefix))?.[0]||'Project'],method:r.status==='existing'?'API':'NEW'})),{namespace:'project',attribute:'data-project-open',active,search:!!q});
  nav.insertAdjacentHTML('beforeend',`<section class="api-collection" id="project-collection"><button class="collection-toggle" data-toggle-project aria-expanded="${open}" aria-controls="project-requests"><span class="collection-icon">▤</span><span class="collection-title">Project<span>Project & Task Management</span></span><span class="collection-count">${rows.length}</span><span class="collection-chevron" aria-hidden="true">${open?'⌄':'›'}</span></button><div class="collection-children" id="project-requests" ${open?'':'hidden'}>${tree||'<p class="collection-empty">Không tìm thấy API trong Project.</p>'}</div></section>`);
 }
 function detail(id){
  const r=docs.find(r=>r.id===id);if(!r)return;
  active=id;expanded=true;
  document.dispatchEvent(new CustomEvent('api-collection-selected',{detail:'project'}));
  el('#crumb').textContent='Project / '+r.name;
  el('header > div').innerHTML=`Developer portal <span>/</span> Project <span>/</span> <strong id="crumb">${safe(r.name)}</strong>`;
  el('#main').innerHTML=`<button class="back" data-home>← Tổng quan API</button><div class="eyebrow">PROJECT · API REFERENCE</div><h1>${safe(r.name)}</h1><p class="lead">Nguồn: Product Architect 3 .pdf · Trang ${safe(r.page)}</p><div class="endpoint"><span class="method">API</span><code>${safe(r.path)}</code></div><div class="note"><span>ⓘ</span><div><strong>${r.status==='existing'?'Được PDF ghi là API đã có':'API cần bổ sung theo PDF'}</strong><p>${r.status==='existing'?'Chưa xác minh hoạt động trên server.':'Đây là nội dung đề xuất trong tài liệu, chưa khẳng định endpoint đã được triển khai.'} Method và cơ chế xác thực chưa được cung cấp.</p></div></div><p class="description">${safe(r.description)}</p><div class="section-title"><h2>Tham số theo tài liệu</h2></div>${r.params.length?`<table><thead><tr><th>THAM SỐ</th><th>YÊU CẦU</th><th>MÔ TẢ / GIÁ TRỊ</th></tr></thead><tbody>${r.params.map(p=>`<tr><td><code>${safe(p.name)}</code></td><td>${safe(p.required)}</td><td>${safe(p.description)}</td></tr>`).join('')}</tbody></table>`:'<p class="description">PDF chưa có danh sách tham số cho endpoint này.</p>'}<p class="description">Chưa tạo cURL / body mẫu vì PDF chưa mô tả đủ cách gọi API.</p>`;
  history.replaceState(null,'','#project-'+id);renderNav();
  el('#nav [data-home]')?.classList.remove('active');el('#nav .api-collection:not(#project-collection) .active')?.classList.remove('active');
  window.scrollTo(0,0);
 }
 document.addEventListener('api-nav-rendered',renderNav);
 document.addEventListener('api-collection-selected',e=>{if(e.detail!=='project'){active=null;renderNav()}});
 el('#search').addEventListener('input',renderNav);
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-toggle-project]')){expanded=!expanded;renderNav();el('[data-toggle-project]').focus()}
  const item=e.target.closest('[data-project-open]');if(item)detail(item.dataset.projectOpen);
  if(e.target.closest('[data-open],[data-home]')){active=null;el('header > div').innerHTML=`Developer portal <span>/</span> BPM <span>/</span> <strong id="crumb">${safe(e.target.closest('[data-home]')?'Tổng quan':el('#main h1')?.textContent||'')}</strong>`;renderNav()}
 });
 fetch('project.json').then(r=>{if(!r.ok)throw Error('Không tải được Project');return r.json()}).then(c=>{docs=c.requests;renderNav();const id=location.hash.replace('#project-','');if(docs.some(r=>r.id===id))detail(id)}).catch(e=>{console.error(e);el('#nav').insertAdjacentHTML('beforeend','<p class="collection-empty">Không tải được bộ Project. Hãy tải lại trang.</p>')});
})();
