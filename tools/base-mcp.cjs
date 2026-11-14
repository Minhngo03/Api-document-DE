#!/usr/bin/env node
// MCP server exposing the imported Base 1.0 APIs as tools, authenticated with the
// tokens in .env. Zero dependencies: speaks JSON-RPC 2.0 over newline-delimited stdio.
//
// Register in Claude Code:
//   claude mcp add base -- node D:/Workapp/bpm-api-explorer/base-mcp.cjs
// or add to .mcp.json (see repo). Env override: API_ENV_FILE=path\to\.env
//
// Safety mirrors test-apis.cjs:
// - Write APIs (create/edit/delete/...) refuse unless base_call is given allow_write:true.
// - Requests go only to hosts under `domain` in .env (or ALLOWED_HOSTS).
// - Token values are masked as *** in every response; tokens are never returned.
const core = require('./base-core.cjs');

const SERVER = { name: 'base-api', version: '1.0.0' };
const log = (...a) => process.stderr.write('[base-mcp] ' + a.join(' ') + '\n');

// ---------- load catalog ----------
let COLLECTIONS = [];
const byId = new Map();
function loadCatalog() {
  COLLECTIONS = core.loadCollections();
  byId.clear();
  for (const c of COLLECTIONS) for (const r of c.requests) byId.set(r.id, { c, r });
  log(`loaded ${COLLECTIONS.length} apps, ${byId.size} APIs`);
}

function endpoint(url) { try { return new URL(url.replace(/\{\{[^}]+\}\}/g, 'x')).pathname; } catch { return url; } }

function apiSummary(c, r, env) {
  return {
    id: r.id, app: c.slug, name: r.name, method: r.method, endpoint: endpoint(r.url),
    kind: core.classify(r), group: (r.groupPath || []).join(' / '),
    needs: core.neededVars(r, env), // variables the caller must supply via `vars`
  };
}

// ---------- fetch (same semantics as test-apis.cjs) ----------
async function callApi(req, mask) {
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
  } catch (e) {
    return { ok: false, error: mask(String(e.cause?.code || e.message || e)), ms: Date.now() - t0 };
  }
}

// ---------- tools ----------
const TOOLS = [
  {
    name: 'base_list_apps',
    description: 'Liệt kê các app Base đã nạp (slug, tên, version, số API đọc/ghi). Gọi trước để biết có những bộ nào.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'base_list_apis',
    description: 'Liệt kê API theo bộ hoặc từ khóa. Trả id, method, endpoint, loại read/ghi, và `needs` (biến bắt buộc phải truyền qua base_call). Chỉ liệt kê, không gọi mạng.',
    inputSchema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'Lọc theo slug app, ví dụ "hrm", "crm".' },
        query: { type: 'string', description: 'Từ khóa trong tên/endpoint/mô tả.' },
        kind: { type: 'string', enum: ['read', 'write'], description: 'Chỉ lấy API đọc hoặc ghi.' },
        limit: { type: 'number', description: 'Giới hạn số kết quả (mặc định 100).' },
      },
    },
  },
  {
    name: 'base_get_api',
    description: 'Xem chi tiết 1 API: method, URL, mô tả, các field body / query cần truyền, và ví dụ response (nếu có). Dùng để biết cần truyền gì trước khi gọi.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'id API, ví dụ "hrm-2".' } }, required: ['id'] },
  },
  {
    name: 'base_call',
    description: 'Gọi 1 API Base bằng token trong .env và trả response thật (đã che token). Mặc định chỉ chạy API ĐỌC; API ghi (tạo/sửa/xóa) phải đặt allow_write=true. Truyền ID/tham số qua `vars`.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'id API, ví dụ "hrm-4".' },
        vars: { type: 'object', description: 'Giá trị cho các biến {{...}} còn thiếu, ví dụ {"employee_id":"123","page":"0"}. Không cần truyền token.' },
        allow_write: { type: 'boolean', description: 'Bắt buộc true để chạy API ghi dữ liệu. Mặc định false.' },
      },
      required: ['id'],
    },
  },
];

async function handleTool(name, args) {
  const env = core.readEnv();
  if (name === 'base_list_apps') {
    const apps = COLLECTIONS.map(c => {
      let read = 0, write = 0;
      for (const r of c.requests) (core.classify(r) === 'read' ? read++ : write++, 0);
      return { slug: c.slug, name: c.name, version: c.version, apis: c.requests.length, read, write };
    });
    return { domain: env.domain || '(chưa đặt trong .env)', apps };
  }
  if (name === 'base_list_apis') {
    const q = (args.query || '').toLowerCase();
    const limit = args.limit || 100;
    let out = [];
    for (const c of COLLECTIONS) {
      if (args.app && c.slug !== args.app) continue;
      for (const r of c.requests) {
        if (args.kind && core.classify(r) !== args.kind) continue;
        if (q) {
          const hay = (c.slug + ' ' + r.name + ' ' + r.url + ' ' + (r.description || '') + ' ' + (r.groupPath || []).join(' ')).toLowerCase();
          if (!hay.includes(q)) continue;
        }
        out.push(apiSummary(c, r, env));
      }
    }
    const total = out.length;
    return { total, shown: Math.min(total, limit), apis: out.slice(0, limit) };
  }
  if (name === 'base_get_api') {
    const hit = byId.get(args.id);
    if (!hit) throw new Error('Không có API id: ' + args.id);
    const { c, r } = hit;
    return {
      id: r.id, app: c.slug, name: r.name, method: r.method, url: r.url, kind: core.classify(r),
      group: (r.groupPath || []).join(' / '), description: r.description || '',
      bodyMode: r.bodyMode || 'none',
      fields: (r.fields || []).map(f => ({ key: f.key, example: f.value, type: f.type || 'text', description: f.description || '' })),
      query: (r.query || []).map(f => ({ key: f.key, example: f.value, description: f.description || '' })),
      raw: r.raw || undefined,
      needs: core.neededVars(r, env),
      examples: (r.examples || []).map(e => ({ name: e.name, status: e.status, code: e.code })),
    };
  }
  if (name === 'base_call') {
    const hit = byId.get(args.id);
    if (!hit) throw new Error('Không có API id: ' + args.id);
    const { c, r } = hit;
    const kind = core.classify(r);
    if (kind === 'write' && !args.allow_write) {
      return { refused: true, reason: `API "${r.id}" ghi dữ liệu (${r.name}). Đặt allow_write=true để thực sự chạy.`, kind };
    }
    const mask = core.masker(env);
    const vars = args.vars || {};
    // Let `vars` override by field/query KEY too (many detail APIs store a sample id/path
    // as a literal value, e.g. id=123, not {{id}}), while never touching token fields.
    let rr = r;
    const overridable = k => vars[k] !== undefined && !/access_token|token|password/i.test(k);
    if ((r.fields || []).some(f => overridable(f.key)) || (r.query || []).some(q => overridable(q.key))) {
      rr = { ...r,
        fields: (r.fields || []).map(f => overridable(f.key) ? { ...f, value: String(vars[f.key]) } : f),
        query: (r.query || []).map(q => overridable(q.key) ? { ...q, value: String(vars[q.key]) } : q) };
    }
    const req = core.build(rr, env, vars);
    if (req.skip) return { skipped: req.skip, kind, needs: req.missing || core.neededVars(r, env) };
    const result = await callApi(req, mask);
    return { id: r.id, app: c.slug, name: r.name, kind, request: { method: req.method, url: mask(req.url) }, ...result };
  }
  throw new Error('Unknown tool: ' + name);
}

// ---------- JSON-RPC over stdio ----------
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function reply(id, result) { send({ jsonrpc: '2.0', id, result }); }
function replyErr(id, code, message) { send({ jsonrpc: '2.0', id, error: { code, message } }); }

async function dispatch(msg) {
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;
  try {
    if (method === 'initialize') {
      return reply(id, {
        protocolVersion: params?.protocolVersion || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: SERVER,
        instructions: 'Gọi base_list_apps để xem các bộ, base_list_apis/base_get_api để tìm và xem API, base_call để chạy. Token lấy tự động từ .env; chỉ truyền ID/tham số qua vars.',
      });
    }
    if (method === 'notifications/initialized' || method === 'notifications/cancelled') return; // notifications: no reply
    if (method === 'ping') return reply(id, {});
    if (method === 'tools/list') return reply(id, { tools: TOOLS });
    if (method === 'tools/call') {
      const result = await handleTool(params?.name, params?.arguments || {});
      return reply(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
    }
    if (isNotification) return;
    return replyErr(id, -32601, 'Method not found: ' + method);
  } catch (e) {
    log('error in', method, '-', e.message);
    if (isNotification) return;
    // For tools/call, surface the error as tool content so the model can read it.
    if (method === 'tools/call') return reply(id, { content: [{ type: 'text', text: 'Lỗi: ' + e.message }], isError: true });
    return replyErr(id, -32000, e.message);
  }
}

function main() {
  try { loadCatalog(); } catch (e) { log('FATAL loadCatalog:', e.message); process.exit(1); }
  let buf = '', pending = 0, ended = false;
  const track = p => { pending++; Promise.resolve(p).finally(() => { pending--; if (ended && pending === 0) process.exit(0); }); };
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg; try { msg = JSON.parse(line); } catch { log('bad JSON line'); continue; }
      track(dispatch(msg)); // keep process alive until in-flight calls settle
    }
  });
  process.stdin.on('end', () => { ended = true; if (pending === 0) process.exit(0); });
  log('ready on stdio');
}
main();
