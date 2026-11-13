(()=>{
 const state=new Map();
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(rows,{namespace,attribute,active=null,search=false}={}){
  const root={children:[],folders:new Map()};
  for(const row of rows){let node=root;for(const part of row.groupPath||[]){if(!node.folders.has(part)){const folder={kind:'folder',name:part,children:[],folders:new Map()};node.folders.set(part,folder);node.children.push(folder)}node=node.folders.get(part)}node.children.push({kind:'item',row})}
  function count(n){return n.children.reduce((sum,c)=>sum+(c.kind==='item'?1:count(c)),0)}
  function contains(n){return n.children.some(c=>c.kind==='item'?c.row.id===active:contains(c))}
  function html(n,path=[]){return n.children.map(c=>{if(c.kind==='item'){const r=c.row;return `<button ${attribute}="${safe(r.id)}" class="${r.id===active?'active':''}"><span class="tiny-method">${safe(r.method||'API')}</span>${safe(r.name)}</button>`}const parts=[...path,c.name],key=JSON.stringify([namespace,...parts]),open=search||(state.has(key)?state.get(key):contains(c));return `<details class="api-folder" data-folder-state="${safe(key)}" data-folder-search="${search?'true':'false'}" ${open?'open':''}><summary><span class="folder-label">${safe(c.name)}</span><span class="folder-count">${count(c)}</span></summary><div class="folder-content">${html(c,parts)}</div></details>`}).join('')}
  return html(root);
 }
 document.addEventListener('toggle',e=>{const d=e.target;if(d instanceof HTMLDetailsElement&&d.dataset.folderState&&d.isConnected&&d.dataset.folderSearch!=='true')state.set(d.dataset.folderState,d.open)},true);
 window.ApiNavTree={render};
})();
