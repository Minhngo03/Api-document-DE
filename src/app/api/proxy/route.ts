/**
 * Proxy cho tab "Thử API": trình duyệt → proxy → API Base → trả kết quả về.
 * Cần proxy vì API Base không trả header CORS nên trình duyệt không đọc được response khi gọi thẳng.
 *
 * Giới hạn an toàn:
 * - Chỉ chuyển tiếp tới https://*.base.vn và https://*.base.com.vn (isAllowedHost) — không phải proxy mở.
 * - Chỉ nhận request từ chính trang này (kiểm tra Origin).
 * - Không theo redirect (tránh bị chuyển sang host ngoài danh sách).
 * - Không lưu, không ghi log request/token. Response cắt ở 2 MB, quá 30 giây thì huỷ.
 */
import { NextResponse, type NextRequest } from "next/server";
import { isAllowedHost, type ProxyRequest, type ProxyResponse } from "@/lib/request";

export const dynamic = "force-dynamic";

const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const DROP_HEADERS = new Set(["host", "content-length", "origin", "referer", "connection", "transfer-encoding", "accept-encoding"]);
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 30_000;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  // Chỉ cho chính trang này gọi.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail(403, "Proxy chỉ nhận request từ trang tra cứu API.");

  let input: ProxyRequest;
  try {
    input = (await req.json()) as ProxyRequest;
  } catch {
    return fail(400, "Dữ liệu gửi lên không hợp lệ.");
  }

  let target: URL;
  try {
    target = new URL(input.url);
  } catch {
    return fail(400, "URL không hợp lệ. Kiểm tra lại các biến {{...}} chưa điền.");
  }
  if (target.protocol !== "https:") return fail(400, "Chỉ hỗ trợ URL https://.");
  if (!isAllowedHost(target.hostname)) return fail(400, `Không gửi được tới ${target.hostname}: chỉ hỗ trợ *.base.vn và *.base.com.vn.`);
  const method = String(input.method || "").toUpperCase();
  if (!METHODS.has(method)) return fail(400, `Method ${method || "(trống)"} chưa được hỗ trợ.`);

  const headers = new Headers();
  for (const [k, v] of input.headers ?? []) {
    if (k && !DROP_HEADERS.has(k.toLowerCase())) {
      try { headers.append(k, v); } catch { return fail(400, `Header "${k}" không hợp lệ.`); }
    }
  }

  let body: BodyInit | undefined;
  if (method !== "GET") {
    if (input.body?.kind === "text") body = input.body.text;
    else if (input.body?.kind === "form") {
      const fd = new FormData();
      for (const [k, v] of input.body.fields) fd.append(k, v);
      body = fd;
    }
  }

  const started = Date.now();
  try {
    const res = await fetch(target, { method, headers, body, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    const buf = new Uint8Array(await res.arrayBuffer());
    const truncated = buf.byteLength > MAX_BYTES;
    const out: ProxyResponse = {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      ms: Date.now() - started,
      size: buf.byteLength,
      contentType: res.headers.get("content-type") ?? "",
      body: new TextDecoder().decode(truncated ? buf.slice(0, MAX_BYTES) : buf),
      truncated,
      location: res.headers.get("location") ?? undefined,
    };
    return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const timeout = e instanceof Error && e.name === "TimeoutError";
    return fail(502, timeout ? "API Base không phản hồi sau 30 giây." : "Không kết nối được tới API Base. Kiểm tra lại domain hoặc mạng.");
  }
}
