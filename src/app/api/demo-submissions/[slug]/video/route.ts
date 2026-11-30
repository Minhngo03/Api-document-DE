import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { isDemoAdmin, readEntry, videoPath } from "@/lib/demo-store";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await readEntry(slug);
  if (!entry || (!entry.published && !isDemoAdmin(request.headers.get("authorization")?.replace(/^Bearer /, "")))) {
    return new Response(null, { status: 404 });
  }
  const file = videoPath(slug);
  const info = await stat(file).catch(() => null);
  if (!info?.size) return new Response(null, { status: 404 });
  const size = info.size;
  const range = request.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  const start = match ? (match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))) : 0;
  const end = match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (range && (!match || start > end || start >= size)) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const headers = new Headers({
    "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1),
    "Cache-Control": entry.published ? "public, max-age=3600" : "private, no-store",
  });
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream<Uint8Array>;
  return new Response(stream, { status: range ? 206 : 200, headers });
}
