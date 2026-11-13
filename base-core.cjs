// Shared core for the Base 1.0 API tooling (test-apis.cjs and base-mcp.cjs).
// Pure helpers: read .env, build a request from an imported collection entry,
// classify read/write, enforce the host allow-list, mask token values.
const fs = require('fs'), path = require('path');

const root = __dirname;
const collectionsDir = path.join(root, 'dist', 'collections');
const defaultEnvFile = process.env.API_ENV_FILE || path.join(root, '.env');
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

const SKIP_VARS = /^\$|^file_path$|^session_cookie$|\s|[^\x00-\x7F]/;

function readEnv(envFile = defaultEnvFile) {
  if (!fs.existsSync(envFile)) return {};
  const env = {};
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([^#=\s][^=]*?)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return env;
}

function loadCollections() {
  const index = JSON.parse(fs.readFileSync(path.join(collectionsDir, 'index.json'), 'utf8')).collections;
  return index.map(m => ({ ...m, ...JSON.parse(fs.readFileSync(path.join(root, 'dist', m.file), 'utf8')) }));
}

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
// Resolve {{var}} from env first, then from `extra` (per-call overrides from the MCP caller).
function resolver(env, extra = {}) {
  const missing = new Set();
  const resolve = s => String(s ?? '').replace(/\{\{([^{}]+)\}\}/g, (m, name) => {
    if (dynamicVars[name]) return dynamicVars[name]();
    const v = extra[name] !== undefined && extra[name] !== '' ? extra[name] : env[name];
    if (v === undefined || v === '') { missing.add(name); return m; }
    return String(v);
  });
  return { resolve, missing };
}

// Base 1.0 only accepts v2 tokens, sent in a field named `access_token_v2`.
// Docs/cURL keep the original key; only the live call renames it.
const tk = k => (k === 'access_token' ? 'access_token_v2' : k);

// Tokens belong to one Base system, so only call hosts under `domain` from .env.
function hostAllowed(host, env) {
  const domain = (env.domain || '').toLowerCase();
  const extra = (env.ALLOWED_HOSTS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const ok = domain ? [domain, ...extra] : extra.length ? extra : ALLOWED_HOST_SUFFIXES;
  return ok.some(s => host === s || host.endsWith('.' + s));
}

function build(r, env, extra = {}) {
  const { resolve, missing } = resolver(env, extra);
  let url = resolve(r.url).trim();
  const query = (r.query || []).filter(q => !q.disabled);
  if (query.length && !url.includes('?')) url += '?' + new URLSearchParams(query.map(q => [tk(q.key), resolve(q.value)])).toString();
  const headers = {};
  for (const h of (r.headers || [])) if (!h.disabled && !/^cookie$/i.test(h.key)) headers[h.key] = resolve(h.value);
  let body;
  const method = (r.method || 'POST').toUpperCase();
  const fields = (r.fields || []).filter(f => !f.disabled);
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
  if (missing.size) return { skip: 'thiếu biến: ' + [...missing].join(', '), missing: [...missing] };
  let parsed;
  try { parsed = new URL(url); } catch { return { skip: 'URL không hợp lệ: ' + url }; }
  if (parsed.protocol !== 'https:') return { skip: 'chỉ gọi HTTPS' };
  if (!hostAllowed(parsed.hostname, env)) return { skip: `host ${parsed.hostname} không thuộc domain cho phép` };
  return { method, url, headers, body };
}

function masker(env) {
  const secrets = Object.entries(env).filter(([k, v]) => v && v.length >= 6 && k !== 'domain').map(([, v]) => v).sort((a, b) => b.length - a.length);
  return s => { for (const v of secrets) s = String(s).split(v).join('***'); return s; };
}

// Variables a request needs that are not provided by env or dynamics (what the caller must pass).
function neededVars(r, env) {
  const vars = new Set();
  const scan = s => { for (const m of String(s ?? '').matchAll(/\{\{([^{}]+)\}\}/g)) vars.add(m[1]); };
  scan(r.url); scan(r.raw);
  for (const f of (r.fields || [])) scan(f.value);
  for (const q of (r.query || [])) scan(q.value);
  for (const h of (r.headers || [])) scan(h.value);
  return [...vars].filter(v => !dynamicVars[v] && !env[v]);
}

module.exports = {
  root, collectionsDir, defaultEnvFile, ALLOWED_HOST_SUFFIXES, MAX_BODY,
  READ_TOKENS, WRITE_TOKENS, WRITE_NAME, SKIP_VARS,
  readEnv, loadCollections, actionOf, classify, dynamicVars, resolver,
  tk, hostAllowed, build, masker, neededVars,
};
