// Convert a Rework "apidocs" site (e.g. https://basecrm-standard.apidocs.rework.site) into a
// Postman v2.1 collection, so it can be imported with `node import.cjs` like every other source.
//
//   node convert-rework-apidocs.cjs https://basecrm-standard.apidocs.rework.site sources/crm.postman_collection.json "Base CRM"
//
// Every page of such a site embeds the whole API tree in `Client = {...}`:
//   Client.folders   [{id, name, parent_id, real_order}]
//   Client.requests  [{id, name, url, method, params, headers, body, folder_id, real_order, content}]
//   Client.documents [{id, name, content, folder_id}]
// `content` is base64url JSON of rich-text blocks; text lives in `delta[].insert`.
const fs = require('fs'), path = require('path'), https = require('https');

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'api-explorer-import' }, timeout: 30000 }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(Error(`${url} returned HTTP ${res.statusCode}`)); }
      let body = ''; res.setEncoding('utf8'); res.on('data', c => body += c); res.on('end', () => resolve(body));
    }).on('error', reject).on('timeout', function () { this.destroy(Error('Request timed out')); });
  });
}

function extractObject(html, marker) {
  let start = html.indexOf(marker);
  if (start < 0) throw Error(`${marker} not found in page`);
  start += marker.length;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return JSON.parse(html.slice(start, i + 1));
  }
  throw Error(`Unbalanced object after ${marker}`);
}

function richText(content, fallback = '') {
  if (!content) return fallback.trim();
  try {
    const blocks = JSON.parse(Buffer.from(content, 'base64url').toString('utf8'));
    const lines = [];
    (function walk(o) {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o.delta)) lines.push(o.delta.map(d => d.insert || '').join(''));
      Object.values(o).forEach(walk);
    })(blocks);
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() || fallback.trim();
  } catch { return fallback.trim(); }
}

const kv = list => (Array.isArray(list) ? list : []).filter(x => x && x.key).map(x => ({
  key: x.key, value: x.value ?? '', description: x.description || '', type: x.type === 'file' ? 'file' : 'text',
  ...(String(x.selected ?? '1') === '1' ? {} : { disabled: true }),
}));

function toRequest(r) {
  const b = r.body || {}, mode = b.active || 'none';
  const body = mode === 'urlencoded' ? { mode, urlencoded: kv(b.urlencoded) }
    : mode === 'formdata' ? { mode, formdata: kv(b.formdata) }
    : mode === 'raw' ? { mode, raw: b.raw?.content || '' } : undefined;
  const query = kv(r.params);
  return {
    name: r.name,
    request: {
      method: (r.method || 'GET').toUpperCase(),
      header: kv(r.headers),
      ...(body ? { body } : {}),
      url: { raw: r.url || '', ...(query.length ? { query } : {}) },
      description: richText(r.content, r.raw_content || ''),
    },
    response: [],
  };
}

async function main() {
  const [site, out, title] = process.argv.slice(2);
  if (!site || !out) throw Error('Usage: node convert-rework-apidocs.cjs <site-url> <output.json> [title]');
  const base = site.replace(/\/+$/, '');
  const C = extractObject(await get(base + '/home'), 'Client=');
  if (!Array.isArray(C.requests) || !Array.isArray(C.folders)) throw Error('Page did not include Client.requests / Client.folders');
  const byOrder = (a, b) => (a.real_order ?? 0) - (b.real_order ?? 0) || a.id - b.id;
  const build = parentId => [
    ...C.folders.filter(f => String(f.parent_id) === String(parentId)).sort(byOrder)
      .map(f => ({ name: f.name, item: build(f.id) })).filter(f => f.item.length),
    ...C.requests.filter(r => String(r.folder_id) === String(parentId)).sort(byOrder).map(toRequest),
  ];
  const docs = (C.documents || []).map(d => `## ${d.name}\n${richText(d.content)}`).join('\n\n');
  const collection = {
    info: {
      name: title || C.domain || base,
      description: [`Converted from ${base} on ${new Date().toISOString().slice(0, 10)}.`, docs].filter(Boolean).join('\n\n'),
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    item: build(0),
  };
  const placed = JSON.stringify(collection).split('"request":').length - 1;
  if (placed !== C.requests.length) console.warn(`Warning: ${C.requests.length - placed} request(s) sit in folders outside the tree and were skipped.`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(collection, null, 2) + '\n');
  console.log(`Wrote ${out}: ${placed} requests, ${C.folders.length} folders, ${(C.documents || []).length} document(s).`);
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
