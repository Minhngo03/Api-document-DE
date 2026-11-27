import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { AppData, AppMeta, Version } from "./schema";
import { versionSeg } from "./format";
import { CATEGORIES, categoryOf, type CategoryKey } from "./descriptions";

const DIR = path.join(process.cwd(), "data");
let metaCache: AppMeta[] | null = null;
const appCache = new Map<string, AppData>();

export function getApps(): AppMeta[] {
  if (!metaCache) metaCache = JSON.parse(fs.readFileSync(path.join(DIR, "apps.json"), "utf8")).apps as AppMeta[];
  return metaCache;
}

export function getApp(version: Version, slug: string): AppData | null {
  const key = `${versionSeg(version)}-${slug}`;
  const hit = appCache.get(key);
  if (hit) return hit;
  const file = path.join(DIR, "apps", key + ".json");
  if (!fs.existsSync(file)) return null;
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as AppData;
  appCache.set(key, data);
  return data;
}

/** Một app trên trang chủ: gộp các phiên bản cùng tên (vd Asset có cả 3.0 và 1.0). Bản 3.0 đứng trước. */
export type CatalogApp = { name: string; total: number; versions: AppMeta[] };
export type CatalogGroup = { key: CategoryKey; label: string; desc: string; apps: CatalogApp[] };

export function getCatalog(): CatalogGroup[] {
  const byName = new Map<string, CatalogApp>();
  for (const a of getApps()) {
    const k = a.name.toLowerCase();
    const it = byName.get(k) ?? { name: a.name, total: 0, versions: [] };
    it.total += a.count;
    it.versions.push(a);
    byName.set(k, it);
  }
  const all = [...byName.values()];
  for (const it of all) it.versions.sort((x, y) => (x.version === "3.0" ? -1 : y.version === "3.0" ? 1 : 0));
  const groups: CatalogGroup[] = [...CATEGORIES, { key: "other" as const, label: "Khác", desc: "Các bộ API chưa phân nhóm.", apps: [] }]
    .map((c) => ({ key: c.key, label: c.label, desc: c.desc, apps: all.filter((a) => categoryOf(a.name) === c.key).sort((x, y) => x.name.localeCompare(y.name, "vi")) }));
  return groups.filter((g) => g.apps.length);
}

export function getStats() {
  const apps = getApps();
  const count = (v: Version) => apps.filter((a) => a.version === v).reduce((n, a) => n + a.count, 0);
  const endpoints = new Set<string>();
  for (const a of apps) for (const api of getApp(a.version, a.slug)!.apis) if (api.type !== "guide") endpoints.add(api.method + " " + api.url.split("?")[0]);
  return { total: count("1.0") + count("3.0"), apps: apps.length, endpoints: endpoints.size, v1: count("1.0"), v3: count("3.0") };
}
