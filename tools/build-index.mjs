#!/usr/bin/env node
/**
 * Sinh public/search-index.json từ data/ (không cần file nguồn Postman).
 * Mỗi mục: v, a (slug app), an (tên app), id, g (nhóm), n (tên), m (method), u (endpoint rút gọn),
 *          d (mô tả ngắn, tối đa 200 ký tự), k, t.
 * Chạy: npm run index   (normalize tự gọi sau khi ghi data/)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const j = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
const seg = (v) => (v === "3.0" ? "v3" : "v1");
const shortUrl = (u) => String(u ?? "").replace(/^https?:\/\/[^/]+/, "").replace("{{bpm_base_url}}", "");
const clip = (s, n) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) : t;
};

const out = [];
for (const app of j("data", "apps.json").apps) {
  const data = j("data", "apps", `${seg(app.version)}-${app.slug}.json`);
  for (const a of data.apis) {
    const e = { v: app.version, a: app.slug, an: app.name, id: a.id, g: a.group.join(" / "), n: a.name, m: a.method, u: shortUrl(a.url), k: a.kind, t: a.type };
    const d = clip(a.summary, 200);
    if (d) e.d = d;
    out.push(e);
  }
}
fs.writeFileSync(path.join(ROOT, "public", "search-index.json"), JSON.stringify(out));
console.log(`${out.length} mục tìm kiếm → public/search-index.json`);
