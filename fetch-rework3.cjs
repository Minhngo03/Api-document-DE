// Fetch the full Base 3.0 (Rework Public APIs) docs from apidocs.rework.com.
// The docs API is public: POST /api/dev/nav and POST /api/dev/endpoint/<slug> (body {}).
// Saves raw nav + every endpoint + doc into sources/rework3-full.json.
const fs = require('fs'), path = require('path');
const BASE = 'https://apidocs.rework.com/api/dev';
const OUT = path.join(__dirname, 'sources', 'rework3-full.json');

async function api(p, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: '{}', signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 400 * i)); }
  }
}

function collect(nav) {
  const endpoints = new Set(), docs = new Set();
  const walk = n => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    for (const a of (n.apis || [])) if (a.slug) endpoints.add(a.slug);
    for (const d of (n.docs || [])) if (d.slug) docs.add(d.slug);
    for (const ch of (n.children || [])) walk(ch);
  };
  walk(nav.nav || nav);
  return { endpoints: [...endpoints], docs: [...docs] };
}

async function pool(items, size, fn) {
  const q = [...items]; let done = 0;
  const work = async () => { while (q.length) { const it = q.shift(); await fn(it); if (++done % 20 === 0) console.log(`  ${done}/${items.length}`); } };
  await Promise.all(Array.from({ length: size }, work));
}

(async () => {
  console.log('Lấy nav...');
  const nav = await api('/nav');
  const { endpoints, docs } = collect(nav);
  console.log(`Tìm thấy ${endpoints.length} endpoint, ${docs.length} doc.`);
  const out = { site: nav.site, portal: nav.portal, nav: nav.nav, endpoints: {}, docs: {}, fetchedAt: new Date().toISOString() };
  console.log('Tải chi tiết endpoint...');
  await pool(endpoints, 6, async s => { try { out.endpoints[s] = await api('/endpoint/' + encodeURIComponent(s)); } catch (e) { out.endpoints[s] = { _error: String(e) }; } });
  console.log('Tải doc...');
  await pool(docs, 6, async s => { try { out.docs[s] = await api('/doc/' + encodeURIComponent(s)); } catch (e) { out.docs[s] = { _error: String(e) }; } });
  fs.writeFileSync(OUT, JSON.stringify(out));
  const okEp = Object.values(out.endpoints).filter(e => !e._error).length;
  console.log(`\nXONG. endpoint OK: ${okEp}/${endpoints.length}, doc: ${Object.keys(out.docs).length}. Lưu: ${OUT} (${(fs.statSync(OUT).size/1024|0)} KB)`);
})().catch(e => { console.error(e); process.exitCode = 1; });
