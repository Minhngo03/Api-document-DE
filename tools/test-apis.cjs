// Call imported APIs with the tokens in .env and store the responses for the portal's "Test" tab.
//
//   node test-apis.cjs --init-env              write .env.example (and .env if it does not exist yet)
//   node test-apis.cjs                         run every READ-ONLY API whose variables are filled in .env
//   node test-apis.cjs hrm timeoff             only these collections
//   node test-apis.cjs --only hrm-2,hrm-5      only these requests (still read-only)
//   node test-apis.cjs --allow-write hrm-7     also run these WRITE requests (they change real data!)
//   node test-apis.cjs --list                  show which requests are read / write / missing variables, call nothing
//
// Safety:
// - Write requests (create/edit/remove/push/...) are never called unless named in --allow-write.
// - Requests go only to hosts under DOMAIN in .env or the Base hosts below; anything else is skipped.
// - Token values are never printed; they are masked as *** in stored responses.
// - Results land in dist/test-results/<slug>.json (git-ignored, served only by the local preview server).
const fs = require('fs'), path = require('path');

const root = __dirname;
const collectionsDir = path.join(root, 'dist', 'collections');
const resultsDir = path.join(root, 'dist', 'test-results');
const envFile = process.env.API_ENV_FILE || path.join(root, '.env');
const ALLOWED_HOST_SUFFIXES = ['base.vn', 'basecrm.vn', 'base.com.vn'];
const MAX_BODY = 300_000;

const READ_TOKENS = new Set(('get gets list search detail load all records deals logs by time lastupdate byphone messages checkins krs ' +
  'reviews comments answers stages segments jobs services types type tags statuses vendors locations stocks assets audits requests request ' +
  'orders work transactions code id custom actions possible activity activities purposes educations legals relations works awards certs ' +
  'rules templates users username units logins tasks info depts offices positions balance cycles email registrants getlogs checkin codes ' +
  'full basic').split(' '));
const WRITE_TOKENS = new Set(('create add edit update remove delete set push move assign execute approve reject cancel refund link unlink ' +
  'dispose allocate deactivate reactivate publish finalize revoke duplicate exchange pause mark mass sync realtime message bulk send record ' +
  'import upload start').split(' '));
const WRITE_NAME = /\b(create|add|edit|update|set|remove|delete|push|move|assign|approve|reject|cancel|dispose|allocate|deactivate|refund|import|sync)\b/i;

// ---------- env ----------
function readEnv() {
  if (!fs.existsSync(envFile)) return {};
  const env = {};
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([^#=\s][^=]*?)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return env;
}

const SKIP_VARS = /^\$|^file_path$|^session_cookie$|\s|[^\x00-\x7F]/;
const DESCRIBE = {
  domain: 'Domain hệ thống Base của bạn, ví dụ base.vn (URL sẽ thành https://hrm.<domain>/...)',
  url: 'Service: địa chỉ gốc, ví dụ https://service.base.vn',
  baseUrl: 'Service: địa chỉ gốc, thường giống url',
  password: 'CRM: mật khẩu đi kèm crm_access_token (một số API CRM dùng tên chung này)',
};
const isSecretName = n => /token|password/i.test(n);

function initEnv() {
  const index = JSON.parse(fs.readFileSync(path.join(collectionsDir, 'index.json'), 'utf8')).collections;
  const owner = new Map();
  for (const m of index) {
    const c = JSON.parse(fs.readFileSync(path.join(root, 'dist', m.file), 'utf8'));
    for (const r of c.requests) {
      const text = [r.url, r.raw, ...r.fields.map(f => f.value), ...r.headers.map(h => h.value), ...r.query.map(q => q.value)].join(' ');
      for (const [, v] of text.matchAll(/\{\{([^{}]+)\}\}/g)) {
        if (SKIP_VARS.test(v)) continue;
        if (!owner.has(v)) owner.set(v, new Set());
        owner.get(v).add(m.name);
      }
    }
  }
  const lines = [
    '# Token và biến cho API Base 1.0, dùng bởi: node test-apis.cjs',
    '# File này KHÔNG được commit (.gitignore). Không gửi file này cho ai.',
    '# Để trống biến nào thì các API cần biến đó sẽ được bỏ qua.',
    '',
    '# ===== Chung =====',
    `# ${DESCRIBE.domain}`, 'domain=', '',
  ];
  const groups = new Map();
  for (const [v, apps] of owner) {
    if (v === 'domain') continue;
    const key = isSecretName(v) ? [...apps].sort().join(', ') : '~ID và giá trị mẫu (tùy chọn)';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }
  for (const [g, vars] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`# ===== ${g.replace(/^~/, '')} =====`);
    for (const v of vars.sort()) { if (DESCRIBE[v]) lines.push(`# ${DESCRIBE[v]}`); lines.push(`${v}=`); }
    lines.push('');
  }
  const text = lines.join('\n');
  fs.writeFileSync(path.join(root, '.env.example'), text);
  if (!fs.existsSync(envFile)) { fs.writeFileSync(envFile, text); console.log(`Created .env with ${owner.size} variables.`); }
  else console.log(`.env already exists, left untouched. Updated .env.example (${owner.size} variables) for comparison.`);
}

// ---------- request handling ----------
function actionOf(url) {
  const segs = url.split('?')[0].split('/').filter(Boolean);
  let a = segs.pop() || '';
  if (/^\{+[^}]*\}+$/.test(a)) a = segs.pop() || ''; // webhook URLs end with a token
  return a.replace(/last\.update/g, 'lastupdate');
}
function classify(r) {
  const tokens = actionOf(r.url).toLowerCase().split(/[._-]+/).filter(Boolean);
  if (!tokens.length) return 'write';
  if (tokens.some(t => WRITE_TOKENS.has(t)) || WRITE_NAME.test(r.name)) return 'write';
  return tokens.every(t => READ_TOKENS.has(t)) ? 'read' : 'write';
}

const dynamicVars = {
  $timestamp: () => String(Math.floor(Date.now() / 1000)),
  $isoTimestamp: () => new Date().toISOString(),
  $randomInt: () => String(Math.floor(Math.random() * 1000)),
};
function resolver(env) {
  const missing = new Set();
  const resolve = s => String(s ?? '').replace(/\{\{([^{}]+)\}\}/g, (m, name) => {
    if (dynamicVars[name]) return dynamicVars[name]();
    const v = env[name];
    if (v === undefined || v === '') { missing.add(name); return m; }
    return v;
  });
  return { resolve, missing };
}

// Tokens belong to one Base system, so only call hosts under `domain` from .env.
// Extra hosts can be opted into with ALLOWED_HOSTS=a.vn,b.vn in .env.
function hostAllowed(host, env) {
  const domain = (env.domain || '').toLowerCase();
  const extra = (env.ALLOWED_HOSTS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const ok = domain ? [domain, ...extra] : extra.length ? extra : ALLOWED_HOST_SUFFIXES;
  return ok.some(s => host === s || host.endsWith('.' + s));
}

// Base 1.0 chỉ chấp nhận token bản v2 ở field tên `access_token_v2`.
// Tài liệu/cURL hiển thị giữ nguyên key gốc; chỉ khi GỌI THẬT mới đổi sang _v2.
const tk = k => (k === 'access_token' ? 'access_token_v2' : k);

function build(r, env) {
  const { resolve, missing } = resolver(env);
  let url = resolve(r.url).trim();
  const query = r.query.filter(q => !q.disabled);
  if (query.length && !url.includes('?')) url += '?' + new URLSearchParams(query.map(q => [tk(q.key), resolve(q.value)])).toString();
  const headers = {};
  for (const h of r.headers) if (!h.disabled && !/^cookie$/i.test(h.key)) headers[h.key] = resolve(h.value);
  let body;
  const method = (r.method || 'POST').toUpperCase();
  const fields = r.fields.filter(f => !f.disabled);
  if (method !== 'GET' && method !== 'HEAD') {
    if (r.bodyMode === 'formdata') {
      if (fields.some(f => f.type === 'file')) return { skip: 'cần upload file' };
      body = new FormData(); for (const f of fields) body.append(tk(f.key), resolve(f.value).trim());
      for (const k of Object.keys(headers)) if (/^content-type$/i.test(k)) delete headers[k];
    } else if (r.bodyMode === 'raw' && r.raw) {
      body = resolve(r.raw).replace(/"access_token"(\s*:)/g, '"access_token_v2"$1');
      if (!Object.keys(headers).some(k => /^content-type$/i.test(k))) headers['Content-Type'] = 'application/json';
    } else if (fields.length) {
      body = new URLSearchParams(fields.map(f => [tk(f.key), resolve(f.value).trim()])).toString();
      for (const k of Object.keys(headers)) if (/^content-type$/i.test(k)) delete headers[k];
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
  }
  if (missing.size) return { skip: 'thiếu biến trong .env: ' + [...missing].join(', '), missing: [...missing] };
  let parsed;
  try { parsed = new URL(url); } catch { return { skip: 'URL không hợp lệ: ' + url }; }
  if (parsed.protocol !== 'https:') return { skip: 'chỉ gọi HTTPS' };
  if (!hostAllowed(parsed.hostname, env)) return { skip: `host ${parsed.hostname} không thuộc domain cho phép` };
  return { method, url, headers, body };
}

function masker(env) {
  const secrets = Object.entries(env).filter(([k, v]) => v && v.length >= 6 && k !== 'domain').map(([, v]) => v).sort((a, b) => b.length - a.length);
  return s => { for (const v of secrets) s = s.split(v).join('***'); return s; };
}

async function call(req, mask) {
  const t0 = Date.now();
  try {
    const res = await fetch(req.url, { method: req.method, headers: req.headers, body: req.body, redirect: 'manual', signal: AbortSignal.timeout(25000) });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch {}
    const apiCode = json && typeof json === 'object' ? json.code : undefined;
    const ok = res.status >= 200 && res.status < 300 && (apiCode === undefined || apiCode === 1 || apiCode === '1' || apiCode === true);
    const masked = mask(json ? JSON.stringify(json, null, 2) : text);
    return {
      status: res.status, apiCode, message: json?.message ?? '', ok, ms: Date.now() - t0,
      contentType: res.headers.get('content-type') || '', truncated: masked.length > MAX_BODY, body: masked.slice(0, MAX_BODY),
    };
  } catch (e) {
    return { ok: false, error: mask(String(e.cause?.code || e.message || e)), ms: Date.now() - t0 };
  }
}

function parseArgs(argv) {
  const o = { slugs: [], only: null, allowWrite: new Set(), delay: 300 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--init-env') o.init = true;
    else if (a === '--list') o.list = true;
    else if (a === '--only') o.only = new Set(argv[++i].split(',').map(s => s.trim()));
    else if (a === '--allow-write') o.allowWrite = new Set(argv[++i].split(',').map(s => s.trim()));
    else if (a === '--delay') o.delay = Number(argv[++i]);
    else o.slugs.push(a);
  }
  return o;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.init) return initEnv();
  const env = readEnv();
  if (!Object.keys(env).length) { console.log('No .env found. Run: node test-apis.cjs --init-env, then fill in the tokens.'); return; }
  if (!env.domain) console.log('Warning: domain is empty in .env; APIs on https://<app>.{{domain}} will be skipped.');
  const mask = masker(env);
  const index = JSON.parse(fs.readFileSync(path.join(collectionsDir, 'index.json'), 'utf8')).collections;
  const targets = opts.slugs.length ? index.filter(m => opts.slugs.includes(m.slug)) : index;
  const unknown = opts.slugs.filter(s => !index.some(m => m.slug === s));
  if (unknown.length) throw Error('Unknown collection(s): ' + unknown.join(', '));
  fs.mkdirSync(resultsDir, { recursive: true });
  const totals = { ok: 0, fail: 0, skipped: 0 };

  for (const m of targets) {
    const c = JSON.parse(fs.readFileSync(path.join(root, 'dist', m.file), 'utf8'));
    const file = path.join(resultsDir, m.slug + '.json');
    const store = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { slug: m.slug, results: {} };
    const counts = { ok: 0, fail: 0, skipped: 0 };
    for (const r of c.requests) {
      if (opts.only && !opts.only.has(r.id)) continue;
      const kind = classify(r);
      const now = new Date().toISOString();
      let result;
      if (kind === 'write' && !opts.allowWrite.has(r.id)) result = { skipped: 'API ghi dữ liệu: chỉ chạy khi thêm --allow-write ' + r.id, kind };
      else {
        const req = build(r, env);
        if (req.skip) result = { skipped: req.skip, kind };
        else if (opts.list) result = { skipped: 'sẵn sàng chạy (--list không gọi API)', kind };
        else { result = { kind, request: { method: req.method, url: mask(req.url) }, ...(await call(req, mask)) }; await new Promise(res => setTimeout(res, opts.delay)); }
      }
      result.ranAt = now;
      if (opts.list) { console.log(`${r.id.padEnd(14)} ${kind.padEnd(5)} ${result.skipped}`); continue; }
      // keep a previous real response instead of overwriting it with a skip, or with a
      // failure (detail APIs with sample IDs fail here but succeed via fill-details.cjs).
      const prev = store.results[r.id];
      const keepPrev = prev && !prev.skipped && (result.skipped || (!result.ok && prev.ok));
      if (!keepPrev) store.results[r.id] = result;
      if (result.skipped) counts.skipped++; else if (result.ok) counts.ok++; else counts.fail++;
      if (!result.skipped) console.log(`  ${result.ok ? '✓' : '✗'} ${r.id.padEnd(14)} ${String(result.status ?? 'ERR').padEnd(4)} code=${result.apiCode ?? '-'} ${result.ms}ms ${String(result.message || result.error || '').slice(0, 80)}`);
    }
    if (opts.list) continue;
    store.updatedAt = new Date().toISOString();
    const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(store, null, 2)); fs.renameSync(tmp, file);
    console.log(`${m.name.padEnd(10)} ✓ ${counts.ok}  ✗ ${counts.fail}  bỏ qua ${counts.skipped}`);
    for (const k of Object.keys(totals)) totals[k] += counts[k];
  }
  if (!opts.list) console.log(`\nTổng: ✓ ${totals.ok}  ✗ ${totals.fail}  bỏ qua ${totals.skipped}. Kết quả: dist/test-results/ (tab "Test" trong portal).`);
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
