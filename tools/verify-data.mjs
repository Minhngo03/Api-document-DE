#!/usr/bin/env node
/**
 * Kiểm tra dữ liệu sau khi chạy normalize: id duy nhất, chỉ mục khớp dữ liệu, link cũ trỏ đúng trang.
 * Chạy: npm run verify   (thoát mã 1 nếu có lỗi)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const j = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
const seg = (v) => (v === "3.0" ? "v3" : "v1");
const errors = [];

const { apps } = j("data", "apps.json");
const routes = new Set();
const entries = new Set();
let apis = 0;
for (const a of apps) {
  const data = j("data", "apps", `${seg(a.version)}-${a.slug}.json`);
  const ids = new Set();
  for (const api of data.apis) {
    if (ids.has(api.id)) errors.push(`Trùng id trong ${a.version}/${a.slug}: ${api.id}`);
    ids.add(api.id);
    routes.add(`/${seg(a.version)}/${a.slug}/${api.id}/`);
    entries.add(`${a.version}/${a.slug}/${api.id}`);
    if (api.type !== "guide") apis++;
  }
  routes.add(`/${seg(a.version)}/${a.slug}/`);
  const real = data.apis.filter((x) => x.type !== "guide").length;
  if (real !== a.count) errors.push(`Số API lệch ở ${a.version}/${a.slug}: meta ${a.count} ≠ file ${real}`);
}
routes.add("/v1/"); routes.add("/v3/"); routes.add("/");

const index = j("public", "search-index.json");
for (const e of index) if (!entries.has(`${e.v}/${e.a}/${e.id}`)) errors.push(`Chỉ mục trỏ tới mục không tồn tại: ${e.v}/${e.a}/${e.id}`);
if (index.length !== entries.size) errors.push(`Chỉ mục (${index.length}) ≠ số mục dữ liệu (${entries.size})`);

const legacy = j("public", "legacy-map.json");
for (const [k, to] of Object.entries(legacy)) if (!routes.has(to)) errors.push(`Link cũ #${k} → ${to} không tồn tại`);

console.log(`${apps.length} app · ${apis} API · ${index.length} mục tìm kiếm · ${Object.keys(legacy).length} link cũ`);
if (errors.length) {
  console.error(`✗ ${errors.length} lỗi:\n- ` + errors.slice(0, 20).join("\n- "));
  process.exit(1);
}
console.log("✓ Dữ liệu hợp lệ");
