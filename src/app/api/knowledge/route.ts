import { getApp, getApps } from "@/lib/data";
import { listEntries } from "@/lib/demo-store";
import { DEMOS, demoHref } from "@/lib/demos";
import { apiHref } from "@/lib/format";
import { norm } from "@/lib/search";
import { askLocalClaude, localClaudeAllowed } from "@/lib/local-claude";

type Source = { title: string; href: string; detail: string; category: string; keywords: string; endpoint?: string; apps?: string[] };
const stopWords = new Set("toi minh ban cho ve va voi cua de nhu nao gi co can cac nhung mot muon hoi lam api apis endpoint endpoints base tich hop demo dung su dung".split(" "));
const words = (value: string): string[] => norm(value).match(/[a-z0-9]+/g) ?? [];
let catalog: Source[] | undefined;

function apiSources() {
  return catalog ??= getApps().flatMap((app) => (getApp(app.version, app.slug)?.apis ?? []).map((api) => {
    const endpoint = api.method && api.url ? `${api.method} ${api.url.split("?")[0]}` : "";
    const required = [...api.params, ...api.query, ...api.body].filter((param) => param.required && !param.disabled);
    return {
      title: api.name,
      href: apiHref(app.version, app.slug, api.id),
      category: `${app.name} · Base ${app.version}`,
      endpoint: api.type === "api" && !api.deprecated ? endpoint : undefined,
      keywords: `${app.name} ${api.group.join(" ")} ${api.name} ${endpoint}`,
      detail: [
        endpoint,
        api.summary,
        required.length ? `Tham số bắt buộc: ${required.map((param) => param.key).join(", ")}` : "",
        ...api.steps.slice(0, 4),
      ].filter(Boolean).join("\n").slice(0, 2000),
    };
  }));
}

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const question = typeof payload?.question === "string" ? payload.question.trim() : "";
  if (!question || question.length > 1000) {
    return Response.json({ error: "Nhập câu hỏi từ 1 đến 1.000 ký tự." }, { status: 400 });
  }
  const attachment = payload?.attachment;
  const canUseClaude = localClaudeAllowed(request);
  if (attachment !== undefined) {
    if (typeof attachment?.name !== "string" || attachment.name.length > 255 ||
        !/\.(txt|md|json|csv|tsv|yaml|yml|xml|log)$/i.test(attachment.name) ||
        typeof attachment.text !== "string" || !attachment.text.trim() ||
        Buffer.byteLength(attachment.text, "utf8") > 64 * 1024 || attachment.text.includes("\0")) {
      return Response.json({ error: "Tệp phải là văn bản UTF-8 không trống, tối đa 64 KB." }, { status: 400 });
    }
    if (!canUseClaude) return Response.json({ error: "Phân tích tệp cần Claude Code được bật trên bản local." }, { status: 403 });
  }
  const version = question.match(/\b([13]\.0)\b/)?.[1];
  const normalized = norm(question);
  const apiIntent = /\b(apis?|endpoints?|curl|goi api)\b/.test(normalized);
  const demoIntent = /\bdemos?\b/.test(normalized);
  const action = /\bdanh sach\b/.test(normalized) ? "list" : /\bchi tiet\b/.test(normalized) ? "get" : "";
  const query = [...new Set(words(normalized.replace(/\b(lay danh sach|danh sach|lay chi tiet|chi tiet)\b/g, " "))
    .filter((word) => word.length > 1 && !stopWords.has(word)))];
  const apiHint = "Bạn đang tích hợp ứng dụng nào (ví dụ Base Workflow, CRM hoặc Base Table), dùng Base 1.0 hay 3.0, và cần đọc, tạo hay cập nhật dữ liệu gì?";
  if (!query.length && !attachment) return Response.json({ sources: [], message: apiIntent ? apiHint : undefined });
  const demos = [...DEMOS, ...await listEntries(true)].map((demo) => ({
    title: `${demo.title} ${demo.accent}`.trim(),
    href: demoHref(demo.slug),
    category: "Demo tích hợp",
    apps: [demo.source.name, ...demo.targets.map((app) => app.name)],
    keywords: [demo.source.name, ...demo.targets.map((app) => app.name), ...demo.tags, demo.title, demo.accent].join(" "),
    detail: [demo.summary, ...demo.steps.slice(0, 6).map((step, index) => `${index + 1}. ${step.title}: ${step.text}`)].join("\n").slice(0, 2400),
  }));
  const integration = /\b(demo|tich hop|luong|giai phap)\b/.test(normalized);
  const candidates: Source[] = apiSources().filter((item) =>
    (!version || item.category.endsWith(version)) && (!apiIntent || item.endpoint));
  if (!apiIntent || demoIntent) candidates.push(...demos);
  const ranked = candidates
    .map((item) => {
      const title = new Set(words(item.keywords));
      const detail = new Set(words(item.detail));
      const matched = query.filter((word) => title.has(word) || detail.has(word));
      const appMatch = words(item.category.split(" · ")[0]).some((word) => query.includes(word));
      const titleWords = words(item.title);
      const score = matched.reduce((sum, word) => sum + (title.has(word) ? 4 : 1), 0)
        + (action && titleWords.includes(action) ? 5 : 0)
        + query.filter((word) => titleWords.includes(word) || titleWords.includes(word + "s")).length * 2
        + (appMatch ? 6 : 0);
      const boost = (item.category === "Demo tích hợp") === integration ? 1.25 : 1;
      const matchingApps = item.apps?.filter((app) => {
        const parts = words(app).filter((word) => !stopWords.has(word));
        return parts.length > 0 && parts.every((word) => query.includes(word));
      }).length ?? 0;
      const pairBoost = matchingApps >= 2 ? 20 + (matchingApps === item.apps?.length ? 5 : 0) : 0;
      return { item, score: matched.length > 0 && (matched.length >= Math.min(2, query.length) || (apiIntent && appMatch)) ? score * boost + pairBoost : 0 };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const apiRanked = ranked.filter(({ item }) => item.endpoint);
  const mentionedApps = [...new Set(apiRanked.map(({ item }) => item.category))].filter((category) =>
    words(category.split(" · ")[0]).some((word) => query.includes(word)));
  const selected = apiIntent ? [
    ...mentionedApps.slice(0, 3).flatMap((category) =>
      apiRanked.filter(({ item }) => item.category === category).slice(0, 2)),
    ...(mentionedApps.length ? [] : apiRanked.slice(0, 3)),
    ...(demoIntent ? ranked.filter(({ item }) => item.category === "Demo tích hợp").slice(0, 2) : []),
  ] : ranked.slice(0, 3);
  const sources = selected
    .map(({ item: { keywords: _keywords, apps: _apps, ...item } }) => item);
  const message = apiIntent ? (sources.length ? (demoIntent ? "API và demo liên quan:" : "Các endpoint phù hợp trong tài liệu:") : apiHint) : undefined;
  if (!canUseClaude || (!sources.length && !attachment)) return Response.json({ sources, message });
  try {
    const answer = await askLocalClaude(JSON.stringify({
      question,
      attachment: attachment ? { name: attachment.name, text: attachment.text } : undefined,
      sources: sources.map(({ title, category, detail, href }) => ({ title, category, detail, href })),
    }));
    return Response.json({ sources, answer, provider: "Claude · subscription" });
  } catch (error) {
    return Response.json({
      sources, message,
      providerError: error instanceof Error ? error.message : "Không kết nối được Claude Code.",
    });
  }
}
