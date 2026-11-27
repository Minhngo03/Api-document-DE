/**
 * Dựng request THẬT từ tài liệu API để gửi thử (tab "Thử API"), dùng chung cho trình duyệt và proxy.
 * - Domain: chỉ hai hệ thống base.vn và base.com.vn. {{domain}} và host ghi cứng *.base.vn / *.base.com.vn
 *   đều được đổi sang domain đang chọn.
 * - Token: field xác thực (access_token, password, X-API-TOKEN…) lấy từ kho token của người dùng (lib/tokens.ts).
 * Không phụ thuộc React để proxy (server) import được.
 */
import type { ApiDoc } from "./schema";

export const BASE_DOMAINS = ["base.vn", "base.com.vn"] as const;
export type BaseDomain = (typeof BASE_DOMAINS)[number];

/** Host được phép gọi qua proxy: base.vn, base.com.vn và subdomain của chúng. */
export function isAllowedHost(host: string): boolean {
  const h = host.toLowerCase();
  return BASE_DOMAINS.some((d) => h === d || h.endsWith("." + d));
}

/** Thay {{domain}} và đổi đuôi host *.base.vn ↔ *.base.com.vn sang domain đang chọn. */
export function applyDomain(url: string, domain: BaseDomain): string {
  const withDomain = url.replace(/\{\{domain\}\}/g, domain);
  return withDomain.replace(/^(https?:\/\/)([^/?#]+)/i, (_, scheme: string, host: string) => {
    const h = host.toLowerCase();
    const suffix = h.endsWith(".base.com.vn") ? ".base.com.vn" : h.endsWith(".base.vn") ? ".base.vn" : "";
    return scheme + (suffix ? host.slice(0, -suffix.length) + "." + domain : host);
  });
}

export const placeholdersOf = (s: string) => [...String(s ?? "").matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);

/** Tên field chứa thông tin xác thực (header, query hoặc body). */
const AUTH_FIELD = /^(access_token(_v2)?|password|client_token|x-api-token|x-api-password|cookie)$/i;
export const isAuthField = (key: string) => AUTH_FIELD.test(key.trim());

/** Biến token mà API này cần, vd ["hrm_access_token"] hoặc ["sales_access_token", "sales_password"]. */
export function authVarsOf(api: ApiDoc): string[] {
  const rows = [...api.headers, ...api.query, ...api.body].filter((r) => !r.disabled && isAuthField(r.key));
  return [...new Set(rows.flatMap((r) => placeholdersOf(r.value ?? "")))];
}

// ---- Bản nháp request mà người dùng sửa được trong form ----

export type Row = { key: string; value: string; enabled: boolean; file?: boolean; description?: string };
export type Draft = { method: string; url: string; headers: Row[]; query: Row[]; bodyMode: ApiDoc["bodyMode"]; body: Row[]; raw: string };

export function draftFromApi(api: ApiDoc): Draft {
  return {
    method: api.method || "POST",
    url: api.url,
    headers: api.headers.map((h) => ({ key: h.key, value: h.value ?? "", enabled: !h.disabled })),
    query: api.query.map((p) => ({ key: p.key, value: p.value ?? "", enabled: !p.disabled, description: p.description })),
    bodyMode: api.bodyMode,
    body: api.body.map((p) => ({ key: p.key, value: p.value ?? "", enabled: !p.disabled, file: p.type === "file", description: p.description })),
    raw: api.raw,
  };
}

// ---- Gói gửi qua proxy ----

export type ProxyBody = { kind: "none" } | { kind: "text"; text: string } | { kind: "form"; fields: [string, string][] };
export type ProxyRequest = { method: string; url: string; headers: [string, string][]; body: ProxyBody };
export type ProxyResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  ms: number;
  size: number;
  contentType: string;
  body: string;
  truncated: boolean;
  location?: string;
  error?: string;
};

export type Built = {
  request: ProxyRequest;
  /** {{biến}} chưa có giá trị sau khi thay — chưa nên gửi. */
  missing: string[];
  /** Field file (multipart) chưa hỗ trợ gửi thử, bị bỏ qua. */
  skippedFiles: string[];
};

/** Dựng request cuối cùng: thay domain + biến, nối query, tạo body theo bodyMode. */
export function buildRequest(d: Draft, domain: BaseDomain, lookup: (name: string) => string | undefined): Built {
  const missing = new Set<string>();
  const fill = (s: string) =>
    s.replace(/\{\{(\w+)\}\}/g, (m, k: string) => {
      const v = lookup(k);
      if (v === undefined || v === "") { missing.add(k); return m; }
      return v;
    });

  let url = applyDomain(fill(d.url.replace(/\{\{domain\}\}/g, domain)), domain);
  const q = d.query.filter((r) => r.enabled && r.key);
  if (q.length) {
    const sp = new URLSearchParams(q.map((r) => [r.key, fill(r.value)]));
    url += (url.includes("?") ? "&" : "?") + sp.toString();
  }

  const headers: [string, string][] = d.headers.filter((r) => r.enabled && r.key).map((r) => [r.key, fill(r.value)]);
  const hasCT = () => headers.some(([k]) => k.toLowerCase() === "content-type");
  const fields = d.body.filter((r) => r.enabled && r.key);
  const skippedFiles = fields.filter((r) => r.file).map((r) => r.key);

  let body: ProxyBody = { kind: "none" };
  if (d.bodyMode === "urlencoded" && fields.length) {
    if (!hasCT()) headers.push(["Content-Type", "application/x-www-form-urlencoded"]);
    body = { kind: "text", text: new URLSearchParams(fields.map((r) => [r.key, fill(r.value)])).toString() };
  } else if (d.bodyMode === "json") {
    if (!hasCT()) headers.push(["Content-Type", "application/json"]);
    const text = d.raw.trim() ? fill(d.raw) : fields.length ? JSON.stringify(Object.fromEntries(fields.map((r) => [r.key, fill(r.value)]))) : "";
    if (text) body = { kind: "text", text };
  } else if (d.bodyMode === "raw" && d.raw.trim()) {
    if (!hasCT()) headers.push(["Content-Type", "application/json"]);
    body = { kind: "text", text: fill(d.raw) };
  } else if (d.bodyMode === "formdata" && fields.length) {
    // multipart: bỏ Content-Type để fetch tự đặt boundary
    for (let i = headers.length - 1; i >= 0; i--) if (headers[i][0].toLowerCase() === "content-type") headers.splice(i, 1);
    body = { kind: "form", fields: fields.filter((r) => !r.file).map((r) => [r.key, fill(r.value)]) };
  }

  return { request: { method: d.method.toUpperCase(), url, headers, body }, missing: [...missing], skippedFiles };
}
