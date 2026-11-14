import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { AppData, AppMeta, Version } from "./schema";
import { versionSeg } from "./format";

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

export function getStats() {
  const apps = getApps();
  const count = (v: Version) => apps.filter((a) => a.version === v).reduce((n, a) => n + a.count, 0);
  const endpoints = new Set<string>();
  for (const a of apps) for (const api of getApp(a.version, a.slug)!.apis) if (api.type !== "guide") endpoints.add(api.method + " " + api.url.split("?")[0]);
  return { total: count("1.0") + count("3.0"), apps: apps.length, endpoints: endpoints.size, v1: count("1.0"), v3: count("3.0") };
}
