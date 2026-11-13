// Advanced finder in the top toolbar: full-text search + filters (app, version, method,
// read/write) across Base 1.0 (collections) and Base 3.0 (rework). Clicking a result
// jumps to that API by triggering its existing sidebar nav item.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Finer action categories than just read/write.
  const CAT = [
    ['create', /\b(create|add|new|register|issue|generate|import|upload|clone|duplicate)\b/],
    ['delete', /\b(delete|remove|dispose|destroy|revoke|deactivate)\b/],
    ['update', /\b(edit|update|set|change|rename|restore|activate)\b/],
    ['other', /\b(assign|approve|reject|move|push|execute|cancel|mark|exchange|allocate|finalize|publish|send|sync|merge|transfer|link|unlink|start|pause|refund|realtime|bulk|mass)\b/],
  ];
  const kindOf = (name, url, method) => {
    const last = (url || '').split('?')[0].split('/').filter(Boolean).pop() || '';
    const t = (name + ' ' + last).toLowerCase();
    for (const [c, re] of CAT) if (re.test(t)) return c;
    return 'read';
  };

  const KIND_LABEL = { read: 'Đọc', create: 'Tạo', update: 'Sửa', delete: 'Xóa', other: 'Khác' };
  const index = []; const apps = new Set();
  function addEntry(e) { index.push(e); if (e.app) apps.add(e.type + '||' + e.app); }

  async function build() {
    // Base 1.0
    try {
      const idx = await fetch('collections/index.json').then(r => r.json());
      const cols = await Promise.all(idx.collections.map(m => fetch(m.file).then(r => r.json()).then(d => ({ ...m, ...d })).catch(() => null)));
      for (const c of cols.filter(Boolean)) for (const r of c.requests) {
        addEntry({ type: c.version || '1.0', app: c.name, group: (r.groupPath && r.groupPath.length) ? r.groupPath.join(' / ') : 'Chung', name: r.name, method: (r.method || 'POST').toUpperCase(), url: r.url, kind: kindOf(r.name, r.url, r.method), navSel: '[data-imported-open="' + r.id + '"]', hash: '#' + r.id });
      }
    } catch (e) {}
    // Base 3.0
    try {
      const rw = await fetch('rework-v3.json?v=app-modules-20261110-3', {cache:'no-store'}).then(r => r.json());
      const walk = (n, top) => {
        for (const a of (n.apis || [])) addEntry({ type: '3.0', app: top, group: n.name, name: a.name, method: (a.method || 'POST').toUpperCase(), url: a.url || a.slug, kind: kindOf(a.name, a.url, a.method), navSel: '[data-rework-item="' + a.id + '"]', hash: '#rework-item-' + a.id });
        for (const d of (n.docs || [])) addEntry({ type: '3.0', app: top, group: n.name, name: d.name + ' (guide)', method: 'DOC', url: '', kind: 'read', navSel: '[data-rework-item="' + d.id + '"]', hash: '#rework-item-' + d.id });
        for (const ch of (n.children || [])) walk(ch, top);
      };
      // Top level = 3 broad categories; the real apps/modules are the 2nd level
      // (Sales, Lead, Workflow, Task, Project, eOffice, Hiring…). Use those as "app".
      for (const c of rw.collections) {
        if (!['sales-customer-ops', 'work-ops', 'people-ops'].includes(c.slug)) {
          walk(c, c.name);
          continue;
        }
        for (const a of (c.apis || [])) addEntry({ type: '3.0', app: c.name, group: c.name, name: a.name, method: (a.method || 'POST').toUpperCase(), url: a.url || a.slug, kind: kindOf(a.name, a.url, a.method), navSel: '[data-rework-item="' + a.id + '"]', hash: '#rework-item-' + a.id });
        for (const d of (c.docs || [])) addEntry({ type: '3.0', app: c.name, group: c.name, name: d.name + ' (guide)', method: 'DOC', url: '', kind: 'read', navSel: '[data-rework-item="' + d.id + '"]', hash: '#rework-item-' + d.id });
        for (const mod of (c.children || [])) walk(mod, mod.name);
      }
    } catch (e) {}
    // BPM (catalog.json) — listed under Base 3.0 in the sidebar
    try {
      const bpm = await fetch('catalog.json').then(r => r.json());
      for (const r of (bpm.requests || [])) addEntry({ type: '3.0', app: 'BPM', group: (r.group || 'Khác').replace(/^BPM - /, ''), name: r.name, method: (r.method || 'POST').toUpperCase(), url: r.url || '', kind: kindOf(r.name, r.url, r.method), navSel: '[data-open="' + r.id + '"]', hash: '#api-' + r.id });
    } catch (e) {}
    // Project (project.json) — Base 3.0
    try {
      const pj = await fetch('project.json').then(r => r.json());
      for (const r of (pj.requests || [])) addEntry({ type: '3.0', app: 'Project', group: 'Chung', name: r.name, method: (r.method || 'POST').toUpperCase(), url: r.url || r.path || '', kind: kindOf(r.name, r.url || r.path, r.method), navSel: '[data-project-open="' + r.id + '"]', hash: '#project-' + r.id });
    } catch (e) {}
    // Asset (asset.json) — Base 3.0
    try {
      const as = await fetch('asset.json').then(r => r.json());
      for (const r of (as.requests || [])) addEntry({ type: '3.0', app: 'Asset', group: (r.kind === 'webhook' ? 'Webhooks' : 'APIs'), name: r.name, method: (r.method || 'POST').toUpperCase(), url: r.url || '', kind: kindOf(r.name, r.url, r.method), navSel: '[data-asset-open="' + r.id + '"]', hash: '#' + r.id });
    } catch (e) {}
    fillApps();
    computeStats();
    renderDirectory();
    restoreVersionPage();
  }

  // Dynamic home stats across the whole portal (1.0 + 3.0 + BPM/Asset/Project).
  let STATS = null;
  function computeStats() {
    const api1 = index.filter(e => e.type === '1.0');
    const api3 = index.filter(e => e.type === '3.0' && e.method !== 'DOC');
    const apps1 = new Set(api1.map(e => e.app)).size;
    const apps3 = new Set(index.filter(e => e.type === '3.0').map(e => e.app)).size;
    const uniq = new Set([...api1, ...api3].map(e => e.method + ' ' + (e.url || '').split('?')[0]));
    STATS = { total: api1.length + api3.length, apps: apps1 + apps3, endpoints: uniq.size, v1: api1.length, v3: api3.length };
    fillStats();
  }
  function fillStats() {
    if (!STATS) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const n = x => x.toLocaleString('vi-VN');
    set('stat-total', n(STATS.total));
    set('stat-apps', STATS.apps);
    set('stat-endpoints', n(STATS.endpoints));
    set('stat-versions', STATS.v1 + ' · ' + STATS.v3);
    fillMeta();
  }
  // ---- Danh mục các bộ API: thẻ bộ ở trang tổng quan + trang tổng quan từng bộ ----
  const VERSION_LABEL = { '1.0': 'Base 1.0', '3.0': 'Base 3.0' };
  // Mô tả ngắn từng bộ để danh mục mang tính giới thiệu (khác với sidebar chỉ để điều hướng).
  const DESC = {
    bpm: 'Quản lý quy trình nghiệp vụ — tạo & xử lý công việc theo workflow.',
    project: 'Quản lý dự án và công việc của thành viên.',
    task: 'Công việc, khối lượng (workload) và kết quả (output).',
    asset: 'Quản lý tài sản, thiết bị: cấp phát, điều chuyển, thanh lý.',
    workflow: 'Quy trình tự động theo các bước (job, stage).',
    request: 'Đề xuất và phê duyệt yêu cầu nội bộ.',
    sales: 'Bán hàng: deal, pipeline, liên hệ, phân khúc.',
    lead: 'Khách hàng tiềm năng và phân phối lead.',
    prospect: 'Tìm kiếm & tiếp cận khách hàng (chủ yếu chỉ đọc).',
    account: 'Người dùng, phòng ban và cơ cấu tổ chức.',
    wework: 'Quản lý công việc và dự án nhóm.',
    goal: 'Mục tiêu & kết quả then chốt (OKR).',
    crm: 'Khách hàng, cơ hội và giao dịch bán hàng.',
    hrm: 'Hồ sơ và nghiệp vụ nhân sự.',
    checkin: 'Chấm công, điểm danh.',
    schedule: 'Xếp ca và lịch làm việc.',
    timeoff: 'Đơn xin nghỉ phép.',
    overtime: 'Đăng ký làm thêm giờ.',
    payroll: 'Bảng lương.',
    expense: 'Đề nghị chi và hoàn ứng chi phí.',
    finance: 'Nghiệp vụ tài chính.',
    income: 'Dòng tiền vào, doanh thu.',
    bankfeed: 'Đối soát giao dịch ngân hàng.',
    meeting: 'Lịch họp và phòng họp.',
    booking: 'Đặt phòng / tài nguyên.',
    office: 'Công văn, văn bản nội bộ.',
    eoffice: 'Công văn, văn bản và quy trình văn phòng.',
    'e-hiring': 'Tuyển dụng và quản lý ứng viên.',
    hiring: 'Tuyển dụng: tin tuyển, ứng viên, phỏng vấn.',
    onboard: 'Hội nhập nhân viên mới.',
    inside: 'Truyền thông, tin tức nội bộ.',
    square: 'Mạng xã hội nội bộ.',
    table: 'Bảng dữ liệu tùy chỉnh.',
    service: 'Yêu cầu dịch vụ / ticket nội bộ.',
    sign: 'Ký và duyệt tài liệu điện tử.',
    timesheets: 'Chấm công 3.0: check-in, nghỉ phép, tăng ca, lịch làm việc, bảng công.',
    'project (rework)': 'Dự án & công việc trên nền tảng Rework 3.0 (project, task, workload).'
  };
  const descOf = app => DESC[app.toLowerCase()] || ('Bộ API ' + app + ' của Base.');
  function buildCollections() {
    const map = new Map();
    for (const e of index) {
      if (!e.app) continue;
      const key = e.type + '||' + e.app;
      let c = map.get(key);
      if (!c) { c = { key, type: e.type, app: e.app, total: 0, kinds: { read: 0, create: 0, update: 0, delete: 0, other: 0 }, groups: new Set(), entries: [] }; map.set(key, c); }
      c.entries.push(e);
      c.groups.add(e.group || 'Chung');
      if (e.method !== 'DOC') { c.total++; c.kinds[e.kind] = (c.kinds[e.kind] || 0) + 1; }
    }
    return [...map.values()].sort((a, b) => a.app.localeCompare(b.app));
  }
  function renderDirectory() {
    const box = $('#api-directory'); if (!box) return;
    const cols = buildCollections(); if (!cols.length) { box.innerHTML = ''; return; }
    const card = c => `<div class="dir-card"><div class="dir-top"><span class="dir-name">${safe(c.app.toUpperCase())}</span><span class="dir-count">${c.total} API</span></div><p class="dir-desc">${safe(descOf(c.app))}</p></div>`;
    const v3 = cols.filter(c => c.type === '3.0'), v1 = cols.filter(c => c.type === '1.0');
    box.innerHTML = `<div class="dir-group-title">Base 3.0 <span>${v3.length} bộ</span></div><div class="dir-grid">${v3.map(card).join('')}</div><div class="dir-group-title">Base 1.0 <span>${v1.length} bộ</span></div><div class="dir-grid">${v1.map(card).join('')}</div>`;
  }
  function showVersionPage(version, updateUrl = true) {
    state.q = state.app = state.method = state.kind = '';
    state.type = version;
    const input = $('#search'); if (input) input.value = '';
    $$('.flt-chips[data-flt="type"] .chip').forEach(chip => chip.classList.toggle('active', chip.dataset.val === version));
    fillApps(); fillMeta(); closeAppList();
    const resultsBox = $('#search-results'); if (resultsBox) { resultsBox.hidden = true; resultsBox.innerHTML = ''; }
    const cols = buildCollections().filter(c => !version || c.type === version);
    const title = version ? 'Base ' + version : 'Tất cả bộ API';
    const cards = cols.map(c => `<button type="button" class="dir-card" data-version-collection="${safe(c.key)}" style="text-align:left;cursor:pointer;width:100%;font:inherit"><div class="dir-top"><span class="dir-name">${safe(c.app)}</span><span class="dir-count">${c.total} API</span></div><p class="dir-desc">${safe(descOf(c.app))}</p><span class="dir-foot"><span class="dir-foot-meta">Base ${safe(c.type)} · ${c.groups.size} nhóm</span><span class="dir-foot-cta">Xem API →</span></span></button>`).join('');
    const main = $('#main');
    if (main) main.innerHTML = `<button class="back" data-home>← Trang tổng quan</button><div class="eyebrow">DANH MỤC THEO PHIÊN BẢN</div><h1>${safe(title)}</h1><p class="lead">${cols.length} bộ API · ${cols.reduce((n,c)=>n+c.total,0)} API. Chọn một bộ để xem tài liệu.</p><div class="dir-grid">${cards}</div>`;
    const apiMode = $('.mode-btn[data-mode="api"]');
    if (apiMode && !apiMode.classList.contains('active')) apiMode.click();
    const crumb = $('#crumb'); if (crumb) crumb.textContent = title;
    if (updateUrl) history.pushState(null, '', version ? '#base-' + version.replace('.', '-') : '#base-all');
    window.scrollTo(0, 0);
  }
  function restoreVersionPage() {
    const match = location.hash.match(/^#base-(1-0|3-0|all)$/);
    if (match) showVersionPage(match[1] === 'all' ? '' : match[1].replace('-', '.'), false);
  }
  window.addEventListener('popstate', restoreVersionPage);

  function openCollection(key) {
    const c = buildCollections().find(x => x.key === key); if (!c) return;
    const main = $('#main'); if (!main) return;
    const byGroup = new Map();
    for (const e of c.entries) { const g = e.group || 'Chung'; if (!byGroup.has(g)) byGroup.set(g, []); byGroup.get(g).push(e); }
    const shortUrl = u => (u || '').replace(/^https?:\/\/[^/]+/, '').replace('{{bpm_base_url}}', '') || '—';
    const groupsHtml = [...byGroup.entries()].map(([g, items]) => {
      const rows = items.map(e => `<button class="co-row" data-sel="${safe(e.navSel)}" data-hash="${safe(e.hash)}"><span class="co-kind sr-${e.kind}">${KIND_LABEL[e.kind] || e.kind}</span><span class="co-name">${safe(e.name)}</span><span class="co-method">${safe(e.method)}</span><span class="co-url"><code>${safe(shortUrl(e.url))}</code></span></button>`).join('');
      return `<div class="co-group"><div class="co-group-head"><h3>${safe(g)}</h3><span>${items.length}</span></div><div class="co-head"><span>LOẠI</span><span>TÊN API</span><span>METHOD</span><span>ENDPOINT</span></div>${rows}</div>`;
    }).join('');
    main.innerHTML = `<button class="back" data-home>← Trang tổng quan</button><div class="eyebrow">${VERSION_LABEL[c.type] || c.type} · DANH MỤC BỘ</div><h1>${safe(c.app.toUpperCase())}</h1><p class="lead">${c.total} API · ${c.groups.size} nhóm. Chọn một API để xem chi tiết.</p>${groupsHtml}`;
    const crumb = $('#crumb'); if (crumb) crumb.textContent = c.app;
    window.scrollTo(0, 0);
  }
  // Bấm block/tầng ở sidebar → gom các API con (theo DOM) rồi hiện trang liệt kê.
  let NAVMAP = null;
  const navMap = () => (NAVMAP || (NAVMAP = new Map(index.map(e => [e.navSel, e]))));
  const ITEM_ATTRS = ['data-rework-item', 'data-imported-open', 'data-open', 'data-asset-open', 'data-project-open'];
  function entriesInContainer(container) {
    const out = [], seen = new Set();
    container.querySelectorAll(ITEM_ATTRS.map(a => '[' + a + ']').join(',')).forEach(btn => {
      for (const a of ITEM_ATTRS) {
        if (btn.hasAttribute(a)) {
          const sel = '[' + a + '="' + btn.getAttribute(a) + '"]';
          const e = navMap().get(sel);
          if (e && !seen.has(sel)) { seen.add(sel); out.push(e); }
          break;
        }
      }
    });
    return out;
  }
  function openView(title, entries) {
    if (!entries || !entries.length) return;
    const main = $('#main'); if (!main) return;
    const multiApp = new Set(entries.map(e => e.app)).size > 1;
    const byGroup = new Map();
    for (const e of entries) { const g = multiApp ? e.app : (e.group || 'Chung'); if (!byGroup.has(g)) byGroup.set(g, []); byGroup.get(g).push(e); }
    const shortUrl = u => (u || '').replace(/^https?:\/\/[^/]+/, '').replace('{{bpm_base_url}}', '') || '—';
    const groupsHtml = [...byGroup.entries()].map(([g, items]) => {
      const rows = items.map(e => `<button class="co-row" data-sel="${safe(e.navSel)}" data-hash="${safe(e.hash)}"><span class="co-kind sr-${e.kind}">${KIND_LABEL[e.kind] || e.kind}</span><span class="co-name">${safe(e.name)}</span><span class="co-method">${safe(e.method)}</span><span class="co-url"><code>${safe(shortUrl(e.url))}</code></span></button>`).join('');
      return `<div class="co-group"><div class="co-group-head"><h3>${safe(g)}</h3><span>${items.length}</span></div><div class="co-head"><span>LOẠI</span><span>TÊN API</span><span>METHOD</span><span>ENDPOINT</span></div>${rows}</div>`;
    }).join('');
    const total = entries.filter(e => e.method !== 'DOC').length;
    main.innerHTML = `<button class="back" data-home>← Trang tổng quan</button><div class="eyebrow">DANH MỤC API</div><h1>${safe(title)}</h1><p class="lead">${total} API · ${byGroup.size} ${multiApp ? 'bộ' : 'nhóm'}. Chọn một API để xem chi tiết.</p>${groupsHtml}`;
    window.scrollTo(0, 0);
  }
  document.addEventListener('portal-home-shown', () => { fillStats(); renderDirectory(); });

  // Count entries matching the current filters (whole index, not capped at 50).
  function countMatches() {
    const q = state.q.toLowerCase();
    return index.filter(e =>
      (!state.type || e.type === state.type) &&
      (!state.app || (e.type + '||' + e.app) === state.app) &&
      (!state.method || e.method === state.method) &&
      (!state.kind || e.kind === state.kind) &&
      (!q || (e.name + ' ' + e.app + ' ' + e.url).toLowerCase().includes(q))).length;
  }
  // Right of the toolbar: only a context-specific live count while filtering.
  // No static totals — the overview page already shows those.
  function fillMeta() {
    const box = $('#tb-meta'); if (!box) return;
    const n = x => x.toLocaleString('vi-VN');
    const active = state.q || state.app || state.type || state.method || state.kind;
    if (!active || !STATS) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="m live"><b>${n(countMatches())}</b><small>/ ${n(STATS.total)} kết quả</small></div>`
      + `<button class="tb-clear" type="button">Xóa lọc</button>`;
  }

  // Searchable app combobox (type to filter), version-dependent, UPPERCASE names.
  // Names present in both versions get a "· 1.0 / · 3.0" suffix, but only while no
  // version is chosen; once a version is picked the list is filtered so the suffix is dropped.
  function dupNames() { const c = {}; for (const x of apps) { const n = x.split('||')[1]; c[n] = (c[n] || 0) + 1; } return c; }
  const optLabel = (t, n) => { const base = (n || '').toUpperCase(); return (!state.type && dupNames()[n] > 1) ? base + ' · ' + t : base; };
  const appLabel = () => state.app ? optLabel(state.app.split('||')[0], state.app.split('||')[1]) : '';
  function appsForType() {
    return [...apps].map(x => { const [t, n] = x.split('||'); return { t, n }; })
      .filter(a => !state.type || a.t === state.type)
      .sort((a, b) => a.n.localeCompare(b.n) || a.t.localeCompare(b.t));
  }
  function renderAppList(q) {
    const box = $('#flt-app-list'); if (!box) return;
    q = (q || '').toLowerCase();
    const list = appsForType().filter(a => !q || a.n.toLowerCase().includes(q));
    box.innerHTML = `<button class="flt-app-item${state.app ? '' : ' sel'}" data-val="">Tất cả app</button>`
      + list.map(a => { const v = a.t + '||' + a.n; return `<button class="flt-app-item${v === state.app ? ' sel' : ''}" data-val="${safe(v)}">${safe(optLabel(a.t, a.n))}</button>`; }).join('')
      + (list.length ? '' : '<div class="flt-app-empty">Không có app khớp</div>');
  }
  function openAppList() { const box = $('#flt-app-list'); if (box) { renderAppList($('#flt-app-q') ? $('#flt-app-q').value : ''); box.hidden = false; } }
  function closeAppList() {
    const box = $('#flt-app-list'); if (box) box.hidden = true;
    const inp = $('#flt-app-q'); if (inp) inp.value = appLabel();
  }
  function selectApp(v) {
    state.app = v || '';
    closeAppList();
    if (state.app) {
      // Chọn một app → mở thẳng trang bộ đó (liệt kê API theo nhóm)
      const [t, n] = state.app.split('||');
      openView(n.toUpperCase(), index.filter(e => e.type === t && e.app === n));
      const box = $('#search-results'); if (box) box.hidden = true;
      fillMeta();
    } else {
      render();
    }
  }
  // Rebuild when the version filter changes or on first load.
  function fillApps() {
    const list = appsForType();
    if (state.app && !list.some(a => (a.t + '||' + a.n) === state.app)) state.app = '';
    const inp = $('#flt-app-q'); if (inp) inp.value = appLabel();
    renderAppList('');
  }

  const state = { q: '', app: '', type: '', method: '', kind: '' };
  function results() {
    const q = state.q.toLowerCase();
    let out = index.filter(e =>
      (!state.type || e.type === state.type) &&
      (!state.app || (e.type + '||' + e.app) === state.app) &&
      (!state.method || e.method === state.method) &&
      (!state.kind || e.kind === state.kind) &&
      (!q || (e.name + ' ' + e.app + ' ' + e.url).toLowerCase().includes(q)));
    return out.slice(0, 50);
  }
  function render() {
    fillMeta();
    const box = $('#search-results'); if (!box) return;
    const active = state.q || state.app || state.type || state.method || state.kind;
    if (!active) { box.hidden = true; box.innerHTML = ''; return; }
    const rows = results();
    const total = index.filter(e => (!state.type || e.type === state.type) && (!state.app || (e.type + '||' + e.app) === state.app) && (!state.method || e.method === state.method) && (!state.kind || e.kind === state.kind) && (!state.q || (e.name + ' ' + e.app + ' ' + e.url).toLowerCase().includes(state.q.toLowerCase()))).length;
    box.hidden = false;
    box.innerHTML = `<div class="sr-head">${total} kết quả${total > rows.length ? ' (hiện ' + rows.length + ')' : ''}</div>` + (rows.length ? rows.map(e =>
      `<button class="sr-item" data-sel="${safe(e.navSel)}" data-hash="${safe(e.hash)}"><span class="sr-m sr-${e.kind}">${KIND_LABEL[e.kind] || e.kind}</span><span class="sr-name">${safe(e.name)}</span><span class="sr-app">${safe(e.method)} · ${safe(e.app)} · ${e.type}</span></button>`).join('')
      : '<div class="sr-empty">Không có kết quả khớp bộ lọc.</div>');
  }

  function clearAll() {
    state.q = state.app = state.type = state.method = state.kind = '';
    const input = $('#search'); if (input) input.value = '';
    $$('.flt-chips').forEach(g => g.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.val === '')));
    fillApps();
    render();
  }

  function go(sel, hash) {
    const apiBtn = $('.mode-btn[data-mode="api"]');
    if (apiBtn && !apiBtn.classList.contains('active')) apiBtn.click();
    const el = sel && document.querySelector(sel);
    if (el) el.click();
    else { location.hash = hash; location.reload(); }
    const box = $('#search-results'); if (box) { box.hidden = true; }
  }

  function wire() {
    const input = $('#search');
    if (input) input.addEventListener('input', () => { state.q = input.value.trim(); render(); });
    const appInp = $('#flt-app-q');
    if (appInp) {
      appInp.addEventListener('focus', openAppList);
      appInp.addEventListener('input', openAppList);
    }
    document.addEventListener('click', e => {
      if (e.target.closest('.tb-clear')) { clearAll(); return; }
      const versionCard = e.target.closest('[data-version-collection]');
      if (versionCard) { openCollection(versionCard.dataset.versionCollection); return; }
      const corow = e.target.closest('.co-row');
      if (corow) { go(corow.dataset.sel, corow.dataset.hash); return; }
      // Sidebar: bấm block bộ → liệt kê toàn bộ API của bộ (vẫn cho mở/đóng như cũ)
      const colT = e.target.closest('.collection-toggle');
      if (colT) { const cc = colT.closest('.api-collection'); if (cc) { const te = colT.querySelector('.collection-title'); const title = te ? (te.firstChild ? te.firstChild.textContent.trim() : te.textContent.trim()) : 'Bộ API'; openView(title, entriesInContainer(cc)); } }
      // Sidebar: bấm một tầng (folder) → liệt kê API của tầng đó
      const summ = e.target.closest('summary');
      if (summ && summ.parentElement && summ.parentElement.matches && summ.parentElement.matches('details.api-folder')) { const lbl = summ.querySelector('.folder-label'); openView(lbl ? lbl.textContent.trim() : 'Nhóm', entriesInContainer(summ.parentElement)); }
      const appItem = e.target.closest('.flt-app-item');
      if (appItem) { selectApp(appItem.dataset.val); return; }
      if (e.target.closest('.flt-app-caret')) { const i = $('#flt-app-q'); if (i) i.focus(); openAppList(); return; }
      if (!e.target.closest('#flt-app')) closeAppList();
      const chip = e.target.closest('.flt-chips .chip');
      if (chip) { const grp = chip.closest('.flt-chips').dataset.flt; state[grp] = chip.dataset.val; chip.closest('.flt-chips').querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip)); if (grp === 'type') { showVersionPage(chip.dataset.val); return; } render(); }
      const item = e.target.closest('.sr-item');
      if (item) { e.preventDefault(); go(item.dataset.sel, item.dataset.hash); }
      if (!e.target.closest('#api-toolbar')) { const box = $('#search-results'); if (box) box.hidden = true; }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const box = $('#search-results'); if (box) box.hidden = true; closeAppList(); } });
    const input2 = $('#search'); if (input2) input2.addEventListener('focus', render);
  }

  wire(); build();
})();
