import { randomUUID } from "node:crypto";
import { DEMO_DOMAINS, type Demo } from "@/lib/demos";
import { isDemoAdmin, localPublisher, listEntries, publishDemo, submitDemo } from "@/lib/demo-store";
import { askLocalClaude, localClaudeAllowed } from "@/lib/local-claude";

const maxVideo = 100 * 1024 * 1024;
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const admin = (request: Request) => isDemoAdmin(request.headers.get("authorization")?.replace(/^Bearer /, ""));
type Tile = Demo["steps"][number];
function validTiles(value: unknown): value is Tile[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 20 && value.every((item) =>
    typeof item?.title === "string" && item.title.trim().length > 0 && item.title.length <= 160 &&
    typeof item?.text === "string" && item.text.trim().length > 0 && item.text.length <= 2000);
}

export async function GET(request: Request) {
  if (!admin(request)) return fail("Mã quản trị không hợp lệ hoặc chưa cấu hình.", 403);
  return Response.json(await listEntries(false), { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  if (!admin(request)) return fail("Mã quản trị không hợp lệ hoặc chưa cấu hình.", 403);
  const body = await request.json().catch(() => null);
  if (typeof body?.slug !== "string" || !await publishDemo(body.slug)) return fail("Không tìm thấy demo.", 404);
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  if (process.env.VERCEL === "1") return fail("Bản online chưa kết nối kho lưu demo mới.", 503);
  const authorization = request.headers.get("authorization");
  const publisher = await localPublisher(authorization?.replace(/^Bearer /, ""));
  if ((authorization || request.headers.get("x-demo-publish") === "1") && !publisher) {
    return fail("Không có quyền xuất bản demo.", 403);
  }
  const length = Number(request.headers.get("content-length"));
  if (!length || length > maxVideo + 65536) return fail("Dung lượng yêu cầu tối đa là 100 MB cho video.", 413);
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Dữ liệu gửi không hợp lệ.");
  const read = (key: string) => String(form.get(key) || "").trim();
  const title = read("title");
  let summary = read("summary");
  const source = read("source");
  const target = read("target");
  const version = read("version");
  const domain = DEMO_DOMAINS.find((item) => item.key === read("domain"));
  const tiles = (key: string) => read(key).split("\n").map((line) => line.trim()).filter(Boolean)
    .map((line) => {
      const index = line.indexOf("|");
      return index < 0 ? { title: line, text: "" } : { title: line.slice(0, index).trim(), text: line.slice(index + 1).trim() };
    });
  const useClaude = read("submissionMode") === "claude";
  if (useClaude && !localClaudeAllowed(request)) return fail("Đăng bằng Claude chỉ bật trên bản local.", 403);
  let steps = tiles("steps");
  let benefits = tiles("benefits");
  if (!domain || !title || !summary || !source || !target ||
      title.length > 160 || summary.length > 2000 || source.length > 100 || target.length > 100) {
    return fail("Hãy điền đầy đủ thông tin demo trong giới hạn của phiếu.");
  }
  if (useClaude ? read("steps").length + read("benefits").length > 12000 : !validTiles(steps) || !validTiles(benefits)) {
    return fail(useClaude ? "Các bước và lợi ích tối đa 12.000 ký tự." : "Dùng mẫu Tiêu đề | Mô tả cho mỗi dòng.");
  }

  const slug = `submitted-${randomUUID()}`;
  const file = form.get("video");
  const link = read("videoUrl");
  let video: Buffer | undefined;
  let videoUrl: string;
  if (file instanceof File && file.size) {
    if (file.size > maxVideo) return fail("Video vượt quá 100 MB.", 413);
    const header = Buffer.from(await file.slice(0, 12).arrayBuffer());
    if (header.toString("ascii", 4, 8) !== "ftyp") return fail("Hãy chọn video MP4 hợp lệ.");
    videoUrl = `/api/demo-submissions/${slug}/video/`;
  } else {
    const url = URL.canParse(link) ? new URL(link) : null;
    if (!url || url.protocol !== "https:" || url.username || url.password || !/\.mp4$/i.test(url.pathname)) {
      return fail("Hãy chọn file MP4 hoặc nhập link HTTPS trực tiếp tới MP4.");
    }
    videoUrl = url.href;
  }
  if (useClaude) {
    try {
      const response = await askLocalClaude(JSON.stringify({
        title, summary, source, target, steps: read("steps"), benefits: read("benefits"),
      }), "demo");
      const draft = JSON.parse(response.replace(/^```(?:json)?\s*|\s*```$/gi, ""));
      if (typeof draft.summary !== "string" || !draft.summary.trim() || draft.summary.length > 2000 ||
          !validTiles(draft.steps) || !validTiles(draft.benefits)) {
        return fail("Claude trả nội dung chưa đúng cấu trúc. Hãy chỉnh mô tả rồi thử lại.", 422);
      }
      summary = draft.summary.trim();
      steps = draft.steps.map(({ title, text }: Tile) => ({ title: title.trim(), text: text.trim() }));
      benefits = draft.benefits.map(({ title, text }: Tile) => ({ title: title.trim(), text: text.trim() }));
    } catch (error) {
      return fail(error instanceof Error && !(error instanceof SyntaxError)
        ? error.message : "Claude chưa trả được bản demo đúng cấu trúc. Hãy thử lại.", 502);
    }
  }
  if (file instanceof File && file.size) video = Buffer.from(await file.arrayBuffer());
  const demo: Demo = {
    slug, title, summary, accent: "", domain: domain.key, source: { name: source },
    targets: [{ name: target, ...(version === "1.0" || version === "3.0" ? { base: version } : {}) }],
    tags: [], steps, benefitsTitle: "Vai trò và lợi ích của giải pháp", benefitsSummary: "", benefits,
    slides: [{ title, desc: "", video: videoUrl, notes: [] }],
  };
  const author = useClaude ? process.env.DEMO_LOCAL_PUBLISHER_NAME || "claude-local" : publisher;
  await submitDemo(demo, video, author);
  return Response.json({ slug, published: Boolean(author), path: `/demo/${slug}/` }, { status: 201 });
}
