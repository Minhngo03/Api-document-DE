import { connectLocalPublisher } from "@/lib/demo-store";

export async function POST(request: Request) {
  const host = request.headers.get("host") || "";
  if (process.env.DEMO_LOCAL_CONNECTION !== "1" ||
      !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      request.headers.get("origin") !== `http://${host}`) {
    return Response.json({ error: "Kết nối này chỉ dùng trên bản local." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const trim = (value: unknown) => typeof value === "string" ? value.trim() : value;
  if (!await connectLocalPublisher(trim(body?.username), trim(body?.password))) {
    return Response.json({ error: "Tên đăng nhập hoặc mật khẩu không đúng." }, { status: 401 });
  }
  return Response.json({ ok: true });
}
