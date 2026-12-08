#!/usr/bin/env node
/**
 * Chuẩn hoá toàn bộ dữ liệu API về MỘT schema (xem src/lib/schema.ts).
 *
 * Nguồn (5 định dạng cũ): collections/*.json (Postman), rework-v3.json, catalog.json (BPM),
 * project.json, asset.json. Mặc định đọc tools/dist (kết quả của import.cjs) (bắt buộc, hoặc truyền --src <thư mục>).
 *
 * Kết quả:
 *   data/apps.json                danh sách app (nhẹ, dùng cho sidebar/trang chủ)
 *   data/apps/<v1|v3>-<slug>.json chi tiết từng app (chỉ tải khi cần)
 *   public/search-index.json      chỉ mục tìm kiếm (client tải một lần)
 *   public/legacy-map.json        hash cũ (#hrm-5...) -> đường dẫn mới
 *
 * Chạy: node tools/normalize.mjs [--src <thư mục>]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argSrc = process.argv.indexOf("--src");
const SRC = argSrc > 0 ? path.resolve(process.argv[argSrc + 1]) : path.join(ROOT, "tools", "dist");
if (!fs.existsSync(path.join(SRC, "collections"))) {
  console.error(`Không thấy dữ liệu nguồn ở ${SRC}
Chạy "node tools/import.cjs" trước (cần file Postman, xem README) hoặc truyền --src <thư mục>.`);
  process.exit(1);
}
const read = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));

// ---------- helpers ----------
const vseg = (v) => (v === "3.0" ? "v3" : "v1");
const slugify = (s) =>
  String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const str = (v) => (v == null ? "" : String(v));

// Phân loại hành động (giữ nguyên logic bản cũ để kết quả "Đọc/Tạo/Sửa/Xóa" không đổi).
const CAT = [
  ["create", /\b(create|add|new|register|issue|generate|import|upload|clone|duplicate)\b/],
  ["delete", /\b(delete|remove|dispose|destroy|revoke|deactivate)\b/],
  ["update", /\b(edit|update|set|change|rename|restore|activate)\b/],
  ["other", /\b(assign|approve|reject|move|push|execute|cancel|mark|exchange|allocate|finalize|publish|send|sync|merge|transfer|link|unlink|start|pause|refund|realtime|bulk|mass)\b/],
];
const kindOf = (name, url) => {
  const last = str(url).split("?")[0].split("/").filter(Boolean).pop() || "";
  const t = (name + " " + last).toLowerCase();
  for (const [c, re] of CAT) if (re.test(t)) return c;
  return "read";
};

// HTML từ Rework: bỏ nội dung chủ động (script/style/iframe/on*=/javascript:).
const cleanHtml = (s) =>
  str(s)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<(object|embed|link|meta)\b[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/\s(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, "");

// ---------- đầu ra ----------
/** @type {Map<string, any>} key = `${v}-${slug}` */
const apps = new Map();
const legacy = {}; // hash cũ -> path mới
const pathOf = (v, app, id) => `/${vseg(v)}/${app}/${id}/`;

function addApp(version, slug, name, extra = {}) {
  const key = `${vseg(version)}-${slug}`;
  if (apps.has(key)) throw new Error("Trùng app: " + key);
  const app = { version, slug, name, description: "", guide: "", source: "", apis: [], ...extra, _ids: new Set() };
  apps.set(key, app);
  return app;
}
function uniqueId(app, wanted) {
  let id = slugify(wanted) || "api";
  if (app._ids.has(id)) { let n = 2; while (app._ids.has(`${id}-${n}`)) n++; id = `${id}-${n}`; }
  app._ids.add(id);
  return id;
}
function push(app, api, legacyHashes) {
  api.kind ??= kindOf(api.name, api.url);
  app.apis.push(api);
  for (const h of legacyHashes) legacy[h] = pathOf(app.version, app.slug, api.id);
}
const base = () => ({ summary: "", headers: [], query: [], params: [], bodyMode: "none", body: [], raw: "", responses: [], notes: [], steps: [] });

// ---------- 1) Postman (collections/*.json) ----------
{
  const index = read("collections/index.json").collections;
  for (const m of index) {
    const d = read(m.file);
    const slug = m.version === "3.0" ? m.slug.replace(/3$/, "") : m.slug;
    const app = addApp(m.version, slug, m.name, { guide: str(d.description), source: str(d.source || m.source), importedAt: m.importedAt });
    for (const r of d.requests) {
      const api = {
        ...base(),
        id: r.id, type: "api", name: r.name, group: r.groupPath || [], method: str(r.method || "POST").toUpperCase(), url: str(r.url),
        summary: str(r.description),
        headers: (r.headers || []).map((h) => ({ key: h.key, value: str(h.value), disabled: !!h.disabled })),
        query: (r.query || []).map((q) => ({ key: q.key, value: str(q.value), description: str(q.description), disabled: !!q.disabled })),
        bodyMode: ["urlencoded", "formdata", "raw"].includes(r.bodyMode) ? r.bodyMode : "none",
        body: (r.fields || []).map((f) => ({ key: f.key, type: f.type || "text", value: str(f.value), description: str(f.description), disabled: !!f.disabled })),
        raw: str(r.raw),
        responses: (r.examples || []).map((e) => ({ status: str(e.code || e.status), name: str(e.name), example: str(e.body) })),
        auth: r.auth && r.auth.type !== "noauth" ? JSON.stringify(r.auth, null, 2) : undefined,
      };
      push(app, api, [r.id]);
    }
  }
}

// ---------- 2) Rework 3.0 ----------
{
  const rw = read("rework-v3.json");
  const PROMOTE = new Set(["sales-customer-ops"]); // bọc nhiều app: mỗi child là một app
  function walk(app, node, trail) {
    for (const d of node.docs || []) {
      push(app, {
        ...base(), id: uniqueId(app, d.slug || d.name), type: "guide", name: d.name, group: trail, method: "DOC", url: "",
        kind: "read", html: cleanHtml(d.content), docUrl: "https://apidocs.rework.com/doc/" + encodeURIComponent(d.slug || d.id),
      }, ["rework-item-" + d.id]);
    }
    for (const a of node.apis || []) {
      const id = uniqueId(app, a.slug || a.name);
      push(app, {
        ...base(), id, type: "api", name: a.name, group: trail, method: str(a.method || "POST").toUpperCase(), url: str(a.url || a.slug),
        summary: str(a.overview), html: cleanHtml(a.content), deprecated: !!a.deprecated,
        params: (a.params || []).map(rwParam), bodyMode: a.fields && a.fields.length ? (a.bodyMode === "form" ? "urlencoded" : "json") : "none",
        body: (a.fields || []).map(rwParam),
        responses: (a.responses || []).filter((r) => r.example && str(r.example).trim()).map((r) => ({ status: str(r.status), description: str(r.description), example: str(r.example) })),
        docUrl: "https://apidocs.rework.com/endpoint/" + encodeURIComponent(a.slug || a.id),
      }, ["rework-item-" + a.id]);
    }
    for (const c of node.children || []) walk(app, c, [...trail, c.name]);
  }
  const rwParam = (f) => ({ key: f.key, type: f.type || "", value: str(f.example), required: !!f.required, description: str(f.description) });
  for (const c of rw.collections) {
    if (PROMOTE.has(c.slug)) {
      for (const child of c.children || []) {
        const app = addApp("3.0", child.slug, child.name, { source: "Rework · " + c.name });
        walk(app, child, []);
        legacy["rework-v3-" + child.name] = `/v3/${app.slug}/`;
      }
    } else {
      const slug = c.slug === "project" ? "project-rework" : c.slug;
      const app = addApp("3.0", slug, c.name, { source: "Rework · " + (c.group || "Public APIs") });
      walk(app, c, []);
      legacy["rework-v3-" + c.name] = `/v3/${app.slug}/`;
    }
  }
}

// ---------- 3) BPM (catalog.json) ----------
{
  const cat = read("catalog.json");
  const app = addApp("3.0", "bpm", "BPM", { description: "Business Process Management", source: str(cat.source) });
  const kindById = (n) => (n <= 9 ? "read" : n <= 11 ? "create" : n <= 14 ? "update" : n <= 16 ? "other" : "create");
  for (const r of cat.requests) {
    let body = {};
    try { body = JSON.parse(str(r.body).replace(/:\s*\{\{\w+\}\}/g, ": null")); } catch { /* body không phải JSON */ }
    const fields = Object.entries(body).map(([key, v]) => ({
      key, type: v === null ? "biến động" : Array.isArray(v) ? "array" : typeof v, value: JSON.stringify(v),
    }));
    const api = {
      ...base(), id: "bpm-" + r.id, type: "api", name: r.name, group: [str(r.group).replace(/^BPM - /, "")], method: str(r.method || "POST").toUpperCase(),
      url: str(r.url), summary: str(r.description), kind: kindById(Number(r.id)),
      headers: (r.headers || []).map((h) => ({ key: h.key, value: str(h.value), disabled: !!h.disabled })),
      bodyMode: r.body ? "json" : "none", raw: str(r.body), body: fields,
    };
    push(app, api, ["api-" + r.id]);
  }
}

// ---------- 4) Project (project.json) ----------
{
  const p = read("project.json");
  const app = addApp("3.0", "project", "Project", { description: "Project & Task Management", source: str(p.source) });
  for (const r of p.requests) {
    const existing = r.status === "existing";
    push(app, {
      ...base(), id: r.id, type: "reference", name: r.name, group: [], method: "", url: str(r.path), summary: str(r.description), kind: kindOf(r.name, r.path),
      params: (r.params || []).map((x) => ({ key: x.name, required: x.required === "Bắt buộc" ? true : x.required === "Tùy chọn" ? false : undefined, description: str(x.description) })),
      notes: [{
        tone: "info",
        title: existing ? "Được PDF ghi là API đã có" : "API cần bổ sung theo PDF",
        text: (existing ? "Chưa xác minh hoạt động trên server." : "Đây là nội dung đề xuất trong tài liệu, chưa khẳng định endpoint đã được triển khai.") + " Method và cơ chế xác thực chưa được cung cấp.",
      }],
    }, ["project-" + r.id]);
  }
}

// ---------- 5) Asset (asset.json) ----------
{
  const a = read("asset.json");
  const app = addApp("3.0", "asset", "Asset", { description: "Asset Management · API & Webhook", source: str(a.source) });
  for (const r of a.requests) {
    const webhook = r.kind === "webhook";
    const custom = !["Create Asset", "Dispose Asset"].includes(r.name);
    const setup = webhook
      ? custom
        ? "Trong Asset → Settings → Custom Actions, chọn action → More → Webhook. Sao chép endpoint của action tương ứng."
        : "Trong Asset → Settings → Location, chọn location → More → Webhook. Sao chép endpoint " + (r.name === "Create Asset" ? "Create asset API endpoint" : "Dispose asset API endpoint") + "."
      : "";
    push(app, {
      ...base(), id: r.id, type: webhook ? "webhook" : "reference", name: r.name, group: [webhook ? "Webhooks" : "APIs"], method: webhook ? "WEBHOOK" : "", url: str(r.url),
      params: (r.params || []).map((x) => ({
        key: x.name, type: x.type, length: x.length || undefined,
        required: /^Bắt buộc/.test(x.required) ? true : /^Không/.test(x.required) ? false : undefined, description: str(x.description),
      })),
      notes: [{
        tone: "info",
        title: webhook ? "Endpoint theo Location / Custom Action" : "Xác thực bằng access_token",
        text: (webhook ? "Tài liệu hướng dẫn lấy URL từ Asset, không có một URL cố định dùng chung." : "Dùng token của ứng dụng Asset; trên trang này chỉ hiển thị biến {{asset_access_token}}.") + " Tài liệu chưa nêu HTTP method, định dạng body hoặc response mẫu.",
      }],
      steps: webhook ? [
        setup,
        "Trong Workflow → More → Webhook → Manage Workflow Webhooks, dán URL vào job cần thực hiện thao tác.",
        "Trong Transformer, ánh xạ Final key bên Asset với Original Key dạng {custom_key} bên Workflow.",
        "Thiết lập Custom fields với kiểu dữ liệu và field key tương ứng; tạo job và điền các trường bắt buộc.",
      ] : [],
    }, [r.id]);
  }
}

// Datasets belongs to Base 3.0 even when exported inside the CRM collection.
const crm = apps.get("v1-crm");
const datasetApis = crm?.apis.filter((api) => api.group[0] === "Base Datasets Public API") ?? [];
if (datasetApis.length) {
  const datasets = apps.get("v3-datasets") ?? addApp("3.0", "datasets", "Datasets", {
    description: "API quản lý dataset và bản ghi.",
    source: crm.source,
  });
  const moved = new Map();
  for (const api of datasetApis) {
    const id = uniqueId(datasets, api.id);
    push(datasets, { ...api, id }, []);
    moved.set(pathOf(crm.version, crm.slug, api.id), pathOf(datasets.version, datasets.slug, id));
  }
  crm.apis = crm.apis.filter((api) => !datasetApis.includes(api));
  for (const key of Object.keys(legacy)) legacy[key] = moved.get(legacy[key]) ?? legacy[key];
}

// The Project references from Product Architect belong to Base 1.0 Wework.
const project = apps.get("v3-project");
if (project) {
  const wework = apps.get("v1-wework");
  if (!wework) throw new Error("Thiếu module Base 1.0 Wework");
  const moved = new Map();
  for (const api of project.apis) {
    const id = uniqueId(wework, api.id);
    push(wework, { ...api, id }, []);
    moved.set(pathOf(project.version, project.slug, api.id), pathOf(wework.version, wework.slug, id));
  }
  for (const key of Object.keys(legacy)) {
    legacy[key] = moved.get(legacy[key]) ?? (legacy[key] === "/v3/project/" ? "/v1/wework/" : legacy[key]);
  }
  apps.delete("v3-project");
}

// ---------- ghi ----------
const OUT = path.join(ROOT, "data");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "apps"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "public"), { recursive: true });

const list = [];
let totalApis = 0;
const endpoints = new Set();
for (const [key, app] of [...apps.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name, "en"))) {
  const { _ids, apis, ...meta } = app;
  fs.writeFileSync(path.join(OUT, "apps", key + ".json"), JSON.stringify({ ...meta, apis }));
  const real = apis.filter((a) => a.type !== "guide");
  const groups = new Set(apis.map((a) => a.group.join(" / ") || ""));
  list.push({
    version: app.version, slug: app.slug, name: app.name, description: app.description, source: app.source,
    count: real.length, guides: apis.length - real.length, groups: groups.size,
    kinds: real.reduce((o, a) => ((o[a.kind] = (o[a.kind] || 0) + 1), o), {}),
  });
  totalApis += real.length;
  for (const a of real) endpoints.add(a.method + " " + str(a.url).split("?")[0]);
}
fs.writeFileSync(path.join(OUT, "apps.json"), JSON.stringify({ generatedAt: new Date().toISOString(), apps: list }, null, 1));
legacy["base-1-0"] = "/v1/"; legacy["base-3-0"] = "/v3/"; legacy["base-all"] = "/";
fs.writeFileSync(path.join(ROOT, "public", "legacy-map.json"), JSON.stringify(legacy));

const v1 = list.filter((a) => a.version === "1.0").reduce((n, a) => n + a.count, 0);
const v3 = list.filter((a) => a.version === "3.0").reduce((n, a) => n + a.count, 0);
console.log(`Nguồn: ${path.relative(ROOT, SRC) || "."}`);
console.log(`${list.length} app · ${totalApis} API (1.0: ${v1} · 3.0: ${v3}) · ${endpoints.size} endpoint duy nhất · ${Object.keys(legacy).length} link cũ`);

// Chỉ mục tìm kiếm sinh từ data/ vừa ghi.
execFileSync(process.execPath, [path.join(ROOT, "tools", "build-index.mjs")], { stdio: "inherit" });
