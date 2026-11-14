// Auto-fill real IDs into the "detail/get-by-id" APIs so the portal Test tab has full
// examples. Harvests IDs from the list APIs that already returned data, infers the
// resource from each request's name/endpoint, calls the detail APIs with those IDs,
// and stores the live responses. Runs several passes so chained deps (pool -> contact)
// resolve. Read-only; writes are never called. Skips inside/crm.
const core = require('./base-core.cjs');
const fs = require('fs'), path = require('path');

const EXCL = new Set(['inside', 'crm', 'office']);
const resultsDir = path.join(core.root, 'dist', 'test-results');
const env = core.readEnv();
const mask = core.masker(env);
const cols = core.loadCollections().filter(c => !EXCL.has(c.slug));

// resource-name synonyms -> canonical singular
const SYN = { units: 'group', unit: 'group', groups: 'group', depts: 'dept', departments: 'dept', department: 'dept',
  projects: 'project', tasks: 'task', tasklists: 'tasklist', task_lists: 'tasklist', topics: 'topic', cycles: 'cycle',
  openings: 'opening', candidates: 'candidate', pools: 'pool', talent_pools: 'pool', talentpools: 'pool',
  headcounts: 'headcount', requests: 'request', jobs: 'job', workflows: 'workflow', stages: 'stage',
  tickets: 'ticket', records: 'record', contacts: 'contact', meetings: 'meeting', employees: 'employee' };
const canon = w => { w = String(w || '').toLowerCase(); if (SYN[w]) return SYN[w]; return w.replace(/s$/, ''); };

// pool[app][resource] = array of item objects harvested from that app's list responses
const pool = {};
function addItems(app, key, arr) {
  if (!Array.isArray(arr) || !arr.length || typeof arr[0] !== 'object') return;
  const r = canon(key);
  (pool[app] = pool[app] || {});
  pool[app][r] = (pool[app][r] || []).concat(arr.filter(x => x && typeof x === 'object'));
}
function harvestBody(app, body) {
  let j; try { j = JSON.parse(body); } catch { return; } // skip truncated/huge bodies
  const walk = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 2) return;
    for (const [k, v] of Object.entries(o)) {
      if (Array.isArray(v)) addItems(app, k, v);
      else if (v && typeof v === 'object') walk(v, depth + 1);
    }
  };
  walk(j, 0);
}
function harvestStored() {
  for (const c of cols) {
    const f = path.join(resultsDir, c.slug + '.json');
    if (!fs.existsSync(f)) continue;
    const store = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const r of Object.values(store.results || {})) if (r.ok && r.body) harvestBody(c.slug, r.body);
  }
}
// Re-call list APIs with a small page so the JSON is compact (not truncated) and parseable.
const SMALL = { num_per_page: '3', items_per_page: '3', limit: '3', page: '0', page_size: '3' };
const isListLike = r => /(^|[/])(list|all)$/i.test(r.url.split('?')[0].replace(/\.[^./]+$/, m => m)) ||
  /\/(list|get\.all)$/i.test(r.url.split('?')[0]) || /^(list all|get all|list|get all )/i.test(r.name || '');
async function harvestLive() {
  for (const c of cols) {
    for (const r of c.requests) {
      if (core.classify(r) !== 'read' || !isListLike(r)) continue;
      if (core.neededVars(r, env).length) continue; // can't call list that itself needs an id here
      const req = core.build(r, env, SMALL);
      if (req.skip) continue;
      try { // parse the FULL body for ids (lists ignore pagination and can exceed MAX_BODY)
        const res = await fetch(req.url, { method: req.method, headers: req.headers, body: req.body, redirect: 'manual', signal: AbortSignal.timeout(25000) });
        harvestBody(c.slug, await res.text());
      } catch {}
      await new Promise(x => setTimeout(x, 150));
    }
  }
}
function pick(app, resource, field) {
  const arr = pool[app] && pool[app][canon(resource)];
  if (!arr) return undefined;
  for (const it of arr) { const v = it[field]; if (v !== undefined && v !== null && v !== '') return String(v); }
  return undefined;
}

// which resource a request's id refers to: prefer "... of <resource>", else endpoint segment before action
function resourceOf(r) {
  const m = /\bof (?:the )?(\w+)/i.exec(r.name || '');
  if (m) return canon(m[1]);
  const segs = r.url.split('?')[0].split('/').filter(Boolean);
  let a = segs.pop(); if (/^\{+/.test(a)) a = segs.pop();
  return canon(segs.pop() || '');
}
const ID_KEY = /(^|_)(id|ids|path|code|gid|hid)$/i;

// compute {fieldKey: value} overrides for a request from the app's pool
function overridesFor(app, r) {
  const res = resourceOf(r);
  const ov = {};
  let gotAny = false;
  const allIdFields = [...(r.fields || []), ...(r.query || [])].filter(f => !f.disabled && ID_KEY.test(f.key));
  for (const f of allIdFields) {
    const k = f.key;
    if (/^last_id$/i.test(k)) { ov[k] = '0'; continue; }
    let val;
    if (/^path$/i.test(k)) val = pick(app, res, 'path');
    else if (/^id$/i.test(k)) val = pick(app, res, 'id');
    else { const pm = /^(.*?)_(id|ids)$/i.exec(k); if (pm) val = pick(app, pm[1], 'id'); }
    if (val !== undefined) { ov[k] = val; gotAny = true; }
  }
  // also fill {{var}} needs that look like ids/paths (durable: written to .env later)
  for (const v of core.neededVars(r, env)) {
    let val;
    if (/pool_id/i.test(v)) val = pick(app, 'pool', 'id');
    else if (/opening_id/i.test(v)) val = pick(app, 'opening', 'id');
    else if (/candidate_id/i.test(v)) val = pick(app, 'candidate', 'id');
    else if (/contact_id/i.test(v)) val = pick(app, 'contact', 'id');
    else if (/ticket_id/i.test(v)) val = pick(app, 'ticket', 'id');
    else if (/group_path/i.test(v)) val = pick(app, 'group', 'path');
    if (val !== undefined) { ov['__env:' + v] = val; gotAny = true; }
  }
  return { ov, gotAny };
}

async function callApi(req) {
  const t0 = Date.now();
  try {
    const res = await fetch(req.url, { method: req.method, headers: req.headers, body: req.body, redirect: 'manual', signal: AbortSignal.timeout(25000) });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch {}
    const apiCode = json && typeof json === 'object' ? json.code : undefined;
    const ok = res.status >= 200 && res.status < 300 && (apiCode === undefined || apiCode === 1 || apiCode === '1' || apiCode === true);
    const masked = mask(json ? JSON.stringify(json, null, 2) : text);
    return { ok, status: res.status, apiCode, message: json?.message ?? '', ms: Date.now() - t0,
      truncated: masked.length > core.MAX_BODY, body: masked.slice(0, core.MAX_BODY) };
  } catch (e) { return { ok: false, error: mask(String(e.cause?.code || e.message || e)), ms: Date.now() - t0 }; }
}

function applyOverrides(r, ov) {
  const extra = {};
  const over = {};
  for (const [k, v] of Object.entries(ov)) { if (v === undefined) continue; if (k.startsWith('__env:')) extra[k.slice(6)] = v; else over[k] = v; }
  const rr = { ...r,
    fields: (r.fields || []).map(f => over[f.key] !== undefined ? { ...f, value: String(over[f.key]) } : f),
    query: (r.query || []).map(q => over[q.key] !== undefined ? { ...q, value: String(q.value && /\{\{/.test(q.value) ? over[q.key] : over[q.key]) } : q) };
  return { rr, extra, over };
}

async function main() {
  const envPatch = {}; // {{var}} id values to persist to .env
  const okIds = new Set();
  // seed okIds with already-successful requests
  for (const c of cols) { const f = path.join(resultsDir, c.slug + '.json'); if (!fs.existsSync(f)) continue;
    const st = JSON.parse(fs.readFileSync(f, 'utf8')); for (const [id, r] of Object.entries(st.results || {})) if (r.ok) okIds.add(id); }

  console.log('Thu thập ID từ các API list (page nhỏ)...');
  await harvestLive();
  for (let pass = 1; pass <= 3; pass++) {
    harvestStored();
    // merge envPatch into env so {{var}} resolves this pass
    Object.assign(env, envPatch);
    let filled = 0;
    for (const c of cols) {
      const f = path.join(resultsDir, c.slug + '.json');
      const store = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { slug: c.slug, results: {} };
      let changed = false;
      for (const r of c.requests) {
        if (core.classify(r) !== 'read' || okIds.has(r.id)) continue;
        const { ov, gotAny } = overridesFor(c.slug, r);
        if (!gotAny) continue; // nothing new to try
        const { rr, extra } = applyOverrides(r, ov);
        const req = core.build(rr, env, extra);
        if (req.skip) continue;
        const result = { kind: 'read', request: { method: req.method, url: mask(req.url) }, ranAt: new Date().toISOString(), ...(await callApi(req)) };
        store.results[r.id] = result; changed = true;
        if (result.ok) {
          okIds.add(r.id); filled++;
          harvestBody(c.slug, result.body); // feed deeper deps same pass
          for (const [k, v] of Object.entries(ov)) if (k.startsWith('__env:') && v) envPatch[k.slice(6)] = v;
          console.log(`  ✓ ${r.id.padEnd(12)} ${r.name.slice(0, 40)}`);
        } else console.log(`  ✗ ${r.id.padEnd(12)} ${String(result.message || result.error || 'code' + result.apiCode).slice(0, 40)}`);
        await new Promise(res => setTimeout(res, 250));
      }
      if (changed) { store.updatedAt = new Date().toISOString(); fs.writeFileSync(f, JSON.stringify(store, null, 2)); }
    }
    console.log(`Pass ${pass}: điền thêm ${filled} API.`);
    if (!filled) break;
  }

  // persist discovered {{var}} ids to .env (durable for test-apis.cjs & MCP)
  const keys = Object.keys(envPatch);
  if (keys.length) {
    let lines = fs.readFileSync(core.defaultEnvFile, 'utf8').split(/\r?\n/);
    const have = new Set(lines.map(l => (l.match(/^([A-Za-z0-9_ ]+)=/) || [])[1]).filter(Boolean));
    lines = lines.map(l => { const m = l.match(/^(\s*)([A-Za-z0-9_ ]+?)(\s*=\s*)(.*)$/); if (m && envPatch[m[2]] && !m[4].trim()) return m[1] + m[2] + m[3] + envPatch[m[2]]; return l; });
    for (const k of keys) if (!have.has(k)) lines.push(`${k}=${envPatch[k]}`);
    fs.writeFileSync(core.defaultEnvFile, lines.join('\n'));
    console.log('\nĐã lưu ID vào .env (không in giá trị): ' + keys.join(', '));
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
