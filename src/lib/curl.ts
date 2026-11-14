import type { ApiDoc } from "./schema";

const q = (s: string) => "'" + String(s).replace(/'/g, "'\\''") + "'";

/** Lệnh cURL; trả null với mục không có endpoint gọi được (guide, tham chiếu, webhook). */
export function buildCurl(api: ApiDoc, appSlug: string): string | null {
  if (api.type !== "api" || !api.url) return null;
  const parts = [`curl --request ${api.method || "POST"} ${q(api.url)}`];
  const fields = api.body.filter((f) => !f.disabled);

  if (appSlug === "bpm") {
    parts.push('--header "X-API-TOKEN: $BPM_API_TOKEN"', '--header "X-API-PASSWORD: $BPM_API_PASSWORD"', "--header 'Content-Type: application/json'");
    for (const h of api.headers) if (!h.disabled && !/token|password|content-type/i.test(h.key)) parts.push("--header " + q(`${h.key}: ${h.value}`));
    if (api.raw) parts.push("--data-raw " + q(api.raw));
    return parts.join(" \\\n  ");
  }

  for (const h of api.headers) if (!h.disabled && !/content-type/i.test(h.key)) parts.push("--header " + q(`${h.key}: ${h.value}`));

  if (api.bodyMode === "raw") {
    const ct = api.headers.find((h) => !h.disabled && /content-type/i.test(h.key))?.value || "application/json";
    parts.push("--header " + q("Content-Type: " + ct), "--data-raw " + q(api.raw));
  } else if (api.bodyMode === "json") {
    parts.push("--header 'Content-Type: application/json'");
    if (fields.length) parts.push("--data " + q(JSON.stringify(Object.fromEntries(fields.map((f) => [f.key, f.value ?? ""])))));
  } else if (api.bodyMode === "urlencoded" || api.bodyMode === "formdata") {
    if (api.bodyMode === "urlencoded" && fields.length) parts.push("--header 'Content-Type: application/x-www-form-urlencoded'");
    for (const f of fields) {
      const flag = api.bodyMode === "formdata" ? (f.type === "file" ? "--form" : "--form-string") : "--data-urlencode";
      parts.push(flag + " " + q(`${f.key}=${f.type === "file" ? "@" : ""}${f.value ?? ""}`));
    }
  }
  return parts.join(" \\\n  ");
}

/** Nội dung tab "Request body" (để xem/sao chép). */
export function buildBody(api: ApiDoc): string {
  if (api.bodyMode === "raw" || api.bodyMode === "json") {
    if (api.raw) return api.raw;
    if (api.body.length) return JSON.stringify(Object.fromEntries(api.body.map((f) => [f.key, f.value ?? ""])), null, 2);
  }
  return api.body.filter((f) => !f.disabled).map((f) => `${f.key}=${f.value ?? ""}`).join("\n");
}

/** Thay {{biến}} bằng giá trị người dùng đã lưu (chỉ biến không nhạy cảm). */
export const resolveEnv = (s: string, env: Record<string, string>) => s.replace(/\{\{(\w+)\}\}/g, (m, k) => env[k] || m);
