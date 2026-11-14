// Convert sources/rework3-full.json (raw Rework docs API) into dist/rework-v3.json,
// enriching every api entry with method, URL, overview, parameters, request body and
// response examples so the Base 3.0 section shows full details (not just a frame).
const fs = require('fs'), path = require('path');
const full = require('./sources/rework3-full.json');
const OUT = path.join(__dirname, 'dist', 'rework-v3.json');
const SERVER = 'https://api-v3.rework.com';

function serverBase(spec) {
  const s = spec && spec.servers && spec.servers[0] && spec.servers[0].url;
  return s || SERVER;
}
// Flatten an OpenAPI object schema into [{key,type,example,required,description}]
function schemaFields(schema) {
  if (!schema || !schema.properties) return [];
  const req = new Set(schema.required || []);
  return Object.entries(schema.properties).map(([key, p]) => ({
    key, type: p.type || (p.enum ? 'enum' : 'string'),
    example: p.example !== undefined ? (typeof p.example === 'object' ? JSON.stringify(p.example) : String(p.example)) : '',
    required: req.has(key),
    description: p.description || '',
  }));
}
function bodyOf(spec) {
  const ct = spec && spec.requestBody && spec.requestBody.content;
  if (!ct) return { mode: 'none', fields: [] };
  const json = ct['application/json'], form = ct['application/x-www-form-urlencoded'];
  if (json) return { mode: 'json', fields: schemaFields(json.schema) };
  if (form) return { mode: 'form', fields: schemaFields(form.schema) };
  return { mode: 'none', fields: [] };
}
function paramsOf(spec) {
  return (spec && spec.parameters || []).map(p => ({
    key: p.name, in: p.in, required: !!p.required,
    type: (p.schema && p.schema.type) || 'string',
    example: p.schema && p.schema.example !== undefined ? String(p.schema.example) : '',
    description: p.description || '',
  }));
}
// Build a readable example from a response schema (prefer .example, else property examples)
function exampleFromSchema(schema) {
  if (!schema) return '';
  if (schema.example !== undefined) return JSON.stringify(schema.example, null, 2);
  if (schema.properties) {
    const o = {};
    for (const [k, p] of Object.entries(schema.properties)) o[k] = p.example !== undefined ? p.example : (p.type === 'array' ? [] : p.type === 'object' ? {} : p.type || '');
    return JSON.stringify(o, null, 2);
  }
  return '';
}
function responsesOf(spec) {
  const r = spec && spec.responses;
  if (!r) return [];
  return Object.entries(r).map(([status, v]) => {
    const ct = v.content && (v.content['application/json'] || Object.values(v.content)[0]);
    return { status, description: v.description || '', example: ct ? exampleFromSchema(ct.schema) : '' };
  });
}

function enrichApi(a) {
  const raw = full.endpoints[a.slug];
  const e = raw && !raw._error ? raw.endpoint : null;
  if (!e) return { id: a.id, name: a.name, slug: a.slug, method: (a.method || '').toUpperCase(), deprecated: !!a.deprecated, missing: true };
  const spec = e.spec || {};
  const body = bodyOf(spec);
  return {
    id: a.id, name: e.name || a.name, slug: a.slug,
    method: (e.method || a.method || '').toUpperCase(),
    url: serverBase(spec) + (e.path || ''),
    path: e.path || '', operationId: e.operation_id || '',
    deprecated: !!(e.deprecated || a.deprecated),
    overview: e.overview || '', content: e.content || '',
    bodyMode: body.mode, fields: body.fields,
    params: paramsOf(spec),
    responses: responsesOf(spec),
  };
}
function enrichDoc(d) {
  const raw = full.docs[d.slug];
  const doc = raw && !raw._error ? (raw.document || raw.doc || raw) : null;
  return { id: d.id, name: d.name, slug: d.slug, kind: 'doc', content: (doc && (doc.content || doc.body)) || '' };
}
function node(n) {
  return {
    id: n.id, name: n.name, slug: n.slug, icon: n.icon,
    apis: (n.apis || []).map(enrichApi),
    docs: (n.docs || []).map(enrichDoc),
    children: (n.children || []).map(node),
  };
}

const top = full.nav || [];
const collections = top.map(c => ({ ...node(c), group: (full.site && full.site.name) || 'Rework - Public APIs' }));
const out = { source: 'apidocs.rework.com (Rework Public APIs) — fetched ' + (full.fetchedAt || ''), site: full.site && full.site.name, collections };
fs.writeFileSync(OUT, JSON.stringify(out));

// stats
let apis = 0, withUrl = 0, withBody = 0;
const walk = n => { for (const a of n.apis) { apis++; if (a.url) withUrl++; if (a.fields && a.fields.length) withBody++; } n.children.forEach(walk); };
collections.forEach(walk);
console.log(`Ghi ${OUT}`);
console.log(`Nhóm cấp 1: ${collections.length} | API: ${apis} | có URL: ${withUrl} | có body fields: ${withBody}`);
console.log('Nhóm:', collections.map(c => c.name + ' (' + (function cnt(n){let x=n.apis.length;n.children.forEach(ch=>x+=cnt(ch));return x})(c) + ')').join(', '));
