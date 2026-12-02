import { createInterface } from "node:readline";
import { readFile } from "node:fs/promises";

const base = new URL(process.env.DEMO_BASE_URL || "http://127.0.0.1:3033");
const credential = new URL("../.demo-store/claude-publisher.json", import.meta.url);
const text = { type: "string" };
const tiles = {
  type: "array",
  minItems: 1,
  maxItems: 20,
  items: {
    type: "object",
    required: ["title", "text"],
    properties: { title: text, text },
    additionalProperties: false,
  },
};
const tool = {
  name: "publish_integration_demo",
  description: "Xuất bản ngay một demo tích hợp. Chỉ gọi khi tin nhắn hiện tại của người dùng yêu cầu đăng hoặc xuất bản rõ ràng và có link MP4. Tin nhắn đó là xác nhận đăng. Không gọi nếu họ chỉ yêu cầu soạn, xem trước hay chỉnh nội dung. Tóm tắt và tách luồng, điều kiện, lợi ích theo mô tả gốc; không thêm chức năng chưa được nêu. Website tự áp dụng theme.",
  inputSchema: {
    type: "object",
    required: ["title", "summary", "domain", "source", "target", "steps", "benefits", "videoUrl"],
    properties: {
      title: text,
      summary: text,
      domain: { type: "string", enum: ["finance", "hr", "sales", "qa", "ops", "backup", "procurement", "production"] },
      source: text,
      target: text,
      version: { type: "string", enum: ["1.0", "3.0"] },
      steps: tiles,
      benefits: tiles,
      videoUrl: { ...text, description: "Đường dẫn HTTPS trực tiếp đến file MP4." },
    },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
};

async function publish(args) {
  const data = await readFile(credential, "utf8").catch((error) => {
    if (error.code === "ENOENT") throw new Error(`Hãy đăng nhập để kết nối Claude tại ${new URL("/demo/gui/", base).href}, sau đó gửi lại yêu cầu đăng.`);
    throw error;
  });
  const { token } = JSON.parse(data);
  const form = new URLSearchParams();
  for (const key of ["title", "summary", "domain", "source", "target", "version", "videoUrl"]) {
    if (typeof args?.[key] === "string") form.set(key, args[key]);
  }
  for (const key of ["steps", "benefits"]) {
    if (!Array.isArray(args?.[key])) throw new Error("Thiếu các bước hoặc lợi ích của demo.");
    form.set(key, args[key].map((item) => {
      if (typeof item?.title !== "string" || typeof item?.text !== "string") throw new Error("Mỗi mục cần tiêu đề và mô tả.");
      return `${item.title.replace(/[|\r\n]/g, " ")} | ${item.text.replace(/[\r\n]+/g, " ")}`;
    }).join("\n"));
  }
  const result = await fetch(new URL("/api/demo-submissions/", base), {
    method: "POST",
    redirect: "error",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    signal: AbortSignal.timeout(20000),
  });
  const response = await result.json();
  if (!result.ok || !response.published) throw new Error(response.error || "Chưa xuất bản được demo.");
  return new URL(response.path, base).href;
}

const send = (message) => process.stdout.write(JSON.stringify(message) + "\n");
const lines = createInterface({ input: process.stdin });
for await (const line of lines) {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON" } });
    continue;
  }
  if (!request || !("id" in Object(request))) continue;
  const { id, method, params } = request;
  let result;
  if (method === "initialize") {
    result = {
      protocolVersion: params?.protocolVersion === "2025-06-18" ? "2025-06-18" : "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "data-service-demo", version: "1.0.0" },
    };
  } else if (method === "tools/list") {
    result = { tools: [tool] };
  } else if (method === "ping") {
    result = {};
  } else if (method === "tools/call" && params?.name === tool.name) {
    try {
      result = { content: [{ type: "text", text: `Đã đăng demo: ${await publish(params.arguments)}` }] };
    } catch (error) {
      result = { isError: true, content: [{ type: "text", text: error.message }] };
    }
  } else {
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: "Unknown method or tool" } });
    continue;
  }
  send({ jsonrpc: "2.0", id, result });
}
