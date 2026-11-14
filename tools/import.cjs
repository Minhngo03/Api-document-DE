// Import Postman collections listed in sources.json into dist/collections/.
//
//   node import.cjs                 import every collection in sources.json
//   node import.cjs hrm goal        import only these slugs
//   node import.cjs --add "<file>" --slug crm --name CRM [--version 1.0] [--folder "<top-level folder>"]
//                                   register a new collection in sources.json, then import it
//                                   (--folder imports one app from a collection that bundles several)
//
// Source files are read from `sourceDir` (sources.json) unless `file` is absolute.
// Override the folder with the API_SOURCE_DIR environment variable.
const fs = require('fs'), path = require('path');
const { normalizePostman } = require('./sync-engine.cjs');

const root = __dirname;
const configFile = path.join(root, 'sources.json');
const outDir = path.join(root, 'dist', 'collections');
const SENSITIVE_KEY = /token|password|secret|authorization|api[-_]?key|cookie|sessid|sessionid|savelogin|(?:^|_)otp(?:$|_)|session_?(?:token|key|secret)/i;

function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); }
function writeJson(file, data) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n'); fs.renameSync(tmp, file); }

function parseArgs(argv) {
  const opts = { slugs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { opts[a.slice(2)] = argv[++i]; if (opts[a.slice(2)] === undefined) throw Error(`Missing value for ${a}`); }
    else opts.slugs.push(a);
  }
  return opts;
}

// Every credential-looking value in the raw collection; none may survive into the output.
function collectSecrets(node, found = new Set()) {
  if (Array.isArray(node)) { for (const v of node) collectSecrets(v, found); return found; }
  if (!node || typeof node !== 'object') return found;
  if (typeof node.key === 'string' && SENSITIVE_KEY.test(node.key) && typeof node.value === 'string') {
    const v = node.value.trim();
    if (v.length >= 8 && !/^\{\{.*\}\}$/.test(v) && !/^<[^<>]+>$/.test(v)) found.add(v);
  }
  // Tokens embedded in a URL path (e.g. /webhook/.../start/<token>).
  if (typeof node.raw === 'string' && /^https?:\/\//i.test(node.raw)) {
    for (const seg of node.raw.split(/[/?#&=]/)) if (/^[A-Za-z0-9_~-]{40,}$/.test(seg)) found.add(seg);
  }
  for (const v of Object.values(node)) collectSecrets(v, found);
  return found;
}

// Drop folders/requests by name (at any depth), and empty placeholder requests with no URL.
function pruneItems(items, exclude) {
  return (items || []).filter(i => !exclude.includes(i.name)).map(i => i.item ? { ...i, item: pruneItems(i.item, exclude) } : i)
    .filter(i => i.item ? i.item.length : i.request && (typeof i.request.url === 'string' ? i.request.url : i.request.url?.raw));
}

const PLACEHOLDER = /^\{\{[A-Za-z0-9_.-]+\}\}$/;
const textOf = v => typeof v === 'string' ? v : v?.content || '';

// Original key/value lists per request, in the same order normalizePostman emits them,
// so a credential that the source already wrote as a variable keeps its own name.
function collectOriginals(c) {
  if (!Array.isArray(c?.item)) return null;
  const out = [];
  const vals = list => (list || []).filter(x => x.key).map(x => typeof x.value === 'string' ? x.value.trim() : '');
  (function walk(items) {
    for (const i of items) {
      if (i.item) { walk(i.item); continue; }
      if (!i.request) continue;
      const r = i.request;
      out.push({ fields: vals(r.body?.urlencoded || r.body?.formdata), headers: vals(r.header), query: vals(r.url?.query) });
    }
  })(c.item);
  return out;
}

function importOne(entry, sourceDir) {
  const file = path.isAbsolute(entry.file) ? entry.file : path.join(sourceDir, entry.file);
  if (!fs.existsSync(file)) throw Error(`Source file not found: ${file}`);
  const raw = readJson(file);
  let input = raw, folderDescription = '';
  if (entry.folder) {
    // Import one top-level folder of a collection that bundles several apps.
    const folder = (raw.item || []).find(i => i.name === entry.folder);
    if (!folder?.item) throw Error(`Folder "${entry.folder}" not found in ${path.basename(file)}`);
    input = { ...raw, item: folder.item };
    folderDescription = textOf(folder.description);
  }
  if (entry.exclude?.length) input = { ...input, item: pruneItems(input.item, entry.exclude) };
  const tokenVar = `{{${entry.slug}_access_token}}`;
  const swap = v => typeof v === 'string' ? v.replaceAll('{{access_token}}', tokenVar) : v;
  const normalized = normalizePostman(input);
  let originals = collectOriginals(input);
  if (originals && originals.length !== normalized.length) originals = null;
  // A credential already written as a named variable keeps that name (e.g. {{income_access_token}});
  // the generic {{access_token}} and literal secrets become {{<slug>_access_token}}; cookies become {{session_cookie}}.
  const keep = (list, orig) => list.map((x, j) => {
    if (x.value !== '{{access_token}}') return { ...x, value: swap(x.value) };
    if (/cookie|sessid/i.test(x.key)) return { ...x, value: '{{session_cookie}}' };
    const o = orig?.[j] || '';
    return { ...x, value: PLACEHOLDER.test(o) && o !== '{{access_token}}' ? o : tokenVar };
  });
  const requests = normalized.map((r, i) => ({
    ...r,
    id: `${entry.slug}-${i + 1}`,
    url: swap(r.url),
    raw: swap(r.raw),
    query: keep(r.query, originals?.[i]?.query),
    fields: keep(r.fields, originals?.[i]?.fields),
    headers: keep(r.headers, originals?.[i]?.headers),
  }));
  const out = {
    slug: entry.slug,
    name: entry.name,
    version: entry.version || '1.0',
    title: input.info?.name || entry.name,
    source: path.basename(file) + (entry.folder ? ` › ${entry.folder}` : ''),
    description: [textOf(raw.info?.description), folderDescription].filter(Boolean).join('\n\n'),
    importedAt: new Date().toISOString(),
    requests,
  };
  const text = JSON.stringify(out);
  const leaked = [...collectSecrets(raw)].filter(s => text.includes(s));
  if (leaked.length) {
    const where = leaked.map(s => {
      const r = requests.find(r => JSON.stringify(r).includes(s));
      return `${s.slice(0, 6)}…(${s.length} chars) in ${r ? `"${r.name}"` : 'collection description'}`;
    });
    throw Error(`${leaked.length} credential value(s) would leak into output; nothing written for ${entry.slug}: ${where.join('; ')}`);
  }
  writeJson(path.join(outDir, `${entry.slug}.json`), out);
  return out;
}

function writeIndex(config) {
  const collections = config.collections
    .filter(c => fs.existsSync(path.join(outDir, `${c.slug}.json`)))
    .map(c => {
      const data = readJson(path.join(outDir, `${c.slug}.json`));
      return { slug: c.slug, name: c.name, version: data.version, source: data.source, importedAt: data.importedAt, count: data.requests.length, file: `collections/${c.slug}.json` };
    });
  writeJson(path.join(outDir, 'index.json'), { collections });
  return collections;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const config = readJson(configFile);
  const sourceDir = process.env.API_SOURCE_DIR || config.sourceDir;
  fs.mkdirSync(outDir, { recursive: true });

  if (opts.add) {
    if (!opts.slug || !/^[a-z0-9-]+$/.test(opts.slug)) throw Error('--slug is required (lowercase letters, digits, dashes)');
    if (!opts.name) throw Error('--name is required');
    const entry = { slug: opts.slug, name: opts.name, version: opts.version || '1.0', file: opts.add };
    if (opts.folder) entry.folder = opts.folder;
    const existing = config.collections.findIndex(c => c.slug === entry.slug);
    if (existing >= 0) config.collections[existing] = entry; else config.collections.push(entry);
    importOne(entry, sourceDir); // validate before saving the config
    writeJson(configFile, config);
    opts.slugs = [entry.slug];
  }

  const unknown = opts.slugs.filter(s => !config.collections.some(c => c.slug === s));
  if (unknown.length) throw Error(`Unknown slug(s): ${unknown.join(', ')}. Use --add to register a new collection.`);
  const targets = opts.slugs.length ? config.collections.filter(c => opts.slugs.includes(c.slug)) : config.collections;

  let failed = 0;
  for (const entry of targets) {
    try {
      const out = opts.add && entry.slug === opts.slug ? readJson(path.join(outDir, `${entry.slug}.json`)) : importOne(entry, sourceDir);
      const groups = new Set(out.requests.map(r => r.groupPath.join(' / ')).filter(Boolean));
      console.log(`✓ ${entry.name.padEnd(10)} ${String(out.requests.length).padStart(3)} requests, ${groups.size} groups  ← ${out.source}`);
    } catch (e) { failed++; console.error(`✗ ${entry.name.padEnd(10)} ${e.message}`); }
  }
  const index = writeIndex(config);
  console.log(`\nindex.json: ${index.length} collections, ${index.reduce((s, c) => s + c.count, 0)} requests.`);
  if (failed) process.exitCode = 1;
}

try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
