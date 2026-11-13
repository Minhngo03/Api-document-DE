(()=>{
 let docs=[],expanded=false,active=null;
 const el=s=>document.querySelector(s),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const title=r=>r.name;
 function renderNav(){
  const nav=el('#api-v3-collections');if(!nav)return;el('#asset-collection')?.remove();
  const q=el('#search').value.trim().toLowerCase();
  const rows=docs.filter(r=>['asset',r.name,title(r),r.url,JSON.stringify(r.params)].join(' ').toLowerCase().includes(q));
  const open=expanded||!!q;
  const tree=ApiNavTree.render(rows.map(r=>({...r,groupPath:[r.kind==='api'?'APIs':'Webhooks'],method:r.kind==='api'?'API':'HOOK'})),{namespace:'asset',attribute:'data-asset-open',active,search:!!q});
  nav.insertAdjacentHTML('beforeend',`<section class="api-collection" id="asset-collection"><button class="collection-toggle" data-toggle-asset aria-expanded="${open}" aria-controls="asset-requests"><span class="collection-icon">◇</span><span class="collection-title">Asset<span>Asset Management · API & Webhook</span></span><span class="collection-count">${rows.length}</span><span class="collection-chevron" aria-hidden="true">${open?'⌄':'›'}</span></button><div class="collection-children" id="asset-requests" ${open?'':'hidden'}>${tree||'<p class="collection-empty">Không tìm thấy mục phù hợp trong Asset.</p>'}</div></section>`);
 }
 function detail(id){
  const r=docs.find(r=>r.id===id);if(!r)return;active=id;expanded=true;
  document.dispatchEvent(new CustomEvent('api-collection-selected',{detail:'asset'}));
  el('header > div').innerHTML=`Developer portal <span>/</span> Asset <span>/</span> <strong id="crumb">${safe(title(r))}</strong>`;
  const webhook=r.kind==='webhook';
  const custom=!['Create Asset','Dispose Asset'].includes(r.name);
  const setup=webhook?(custom?'Trong Asset → Settings → Custom Actions, chọn action → More → Webhook. Sao chép endpoint của action tương ứng.':'Trong Asset → Settings → Location, chọn location → More → Webhook. Sao chép endpoint '+(r.name==='Create Asset'?'Create asset API endpoint':'Dispose asset API endpoint')+'.'):'';
  el('#main').innerHTML=`<button class="back" data-home>← Tổng quan API</button><div class="eyebrow">ASSET · ${webhook?'WEBHOOK':'API REFERENCE'}</div><h1>${safe(title(r))}</h1><p class="lead">${safe(r.name)} · Nguồn: Tài liệu API & Webhook.docx</p><div class="endpoint"><span class="method">${webhook?'WEBHOOK':'API'}</span><code>${safe(r.url||'Endpoint được lấy trong cấu hình Asset của bạn')}</code></div><div class="note"><span>ⓘ</span><div><strong>${webhook?'Endpoint theo Location / Custom Action':'Xác thực bằng access_token'}</strong><p>${webhook?'Tài liệu hướng dẫn lấy URL từ Asset, không có một URL cố định dùng chung.':'Dùng token của ứng dụng Asset; trên trang này chỉ hiển thị biến {{asset_access_token}}.'} Tài liệu chưa nêu HTTP method, định dạng body hoặc response mẫu.</p></div></div>${webhook?`<div class="section-title"><h2>Thiết lập webhook</h2></div><ol class="description"><li>${safe(setup)}</li><li>Trong Workflow → More → Webhook → Manage Workflow Webhooks, dán URL vào job cần thực hiện thao tác.</li><li>Trong Transformer, ánh xạ Final key bên Asset với Original Key dạng {custom_key} bên Workflow.</li><li>Thiết lập Custom fields với kiểu dữ liệu và field key tương ứng; tạo job và điền các trường bắt buộc.</li></ol>`:''}<div class="section-title"><h2>${webhook?'Final key / dữ liệu truyền':'Tham số theo tài liệu'}</h2></div><table><thead><tr><th>THAM SỐ</th><th>KIỂU / ĐỘ DÀI</th><th>YÊU CẦU</th><th>MÔ TẢ</th></tr></thead><tbody>${r.params.map(p=>`<tr><td><code>${safe(p.name)}</code></td><td>${safe(p.type)}${p.length?' / '+safe(p.length):''}</td><td>${safe(p.required)}</td><td>${safe(p.description)}</td></tr>`).join('')}</tbody></table><p class="description">Thông tin được trích từ tài liệu người dùng cung cấp. Chưa xác minh hoạt động trên server; chưa tạo cURL khi chưa có method và cách truyền body được xác nhận.</p>`;
  el('#nav [data-home]')?.classList.remove('active');el('#nav').querySelectorAll('[data-open].active,[data-project-open].active').forEach(b=>b.classList.remove('active'));
  history.replaceState(null,'','#'+id);renderNav();window.scrollTo(0,0);
 }
 document.addEventListener('api-nav-rendered',renderNav);
 document.addEventListener('api-collection-selected',e=>{if(e.detail!=='asset'){active=null;renderNav()}});
 el('#search').addEventListener('input',renderNav);
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-toggle-asset]')){expanded=!expanded;renderNav();el('[data-toggle-asset]').focus()}
  const item=e.target.closest('[data-asset-open]');if(item)detail(item.dataset.assetOpen);
  if(e.target.closest('[data-open],[data-home],[data-project-open]')){active=null;renderNav()}
 });
 const initial=location.hash.slice(1);
 fetch('asset.json').then(r=>{if(!r.ok)throw Error('Không tải được bộ Asset');return r.json()}).then(c=>{docs=c.requests;renderNav();if(docs.some(r=>r.id===initial))detail(initial)}).catch(e=>{console.error(e);el('#nav').insertAdjacentHTML('beforeend','<p class="collection-empty">Không tải được bộ Asset. Hãy tải lại trang.</p>')});
})();
