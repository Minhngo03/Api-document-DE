"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { DEMO_DOMAINS, type Demo } from "@/lib/demos";
import { NumberedTiles } from "./NumberedTiles";

const endpoint = "/api/demo-submissions/";

async function request(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || "Thao tác chưa thành công. Hãy thử lại.");
  }
  return response.json();
}

export function DemoSubmission({ useClaude = false }: { useClaude?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [publishedPath, setPublishedPath] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    setPublishedPath("");
    try {
      const body = new FormData(form);
      if (useClaude) body.set("submissionMode", "claude");
      const result = await request(endpoint, { method: "POST", body });
      form.reset();
      setMessage(result.published ? "Đã đăng demo." : "Đã gửi demo để quản trị viên duyệt.");
      if (result.published) setPublishedPath(result.path);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không gửi được demo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex max-w-narrow flex-col gap-4 rounded-lg border border-border bg-surface p-6">
      <Input label="Tiêu đề demo" name="title" maxLength={160} required />
      <Textarea label="Tóm tắt giải pháp" name="summary" maxLength={2000} required />
      <Select label="Nhóm nghiệp vụ" name="domain" required>
        {DEMO_DOMAINS.map((domain) => <option key={domain.key} value={domain.key}>{domain.label}</option>)}
      </Select>
      <Input label="Ứng dụng nguồn" name="source" maxLength={100} required />
      <Input label="Ứng dụng đích" name="target" maxLength={100} required />
      <Select label="Phiên bản Base của ứng dụng đích" name="version">
        <option value="">Không áp dụng</option>
        <option value="1.0">Base 1.0</option>
        <option value="3.0">Base 3.0</option>
      </Select>
      <Textarea label="Các bước xử lý" helper={useClaude ? "Mô tả tự nhiên. Claude sẽ tách thành từng bước." : "Mỗi dòng theo mẫu Tiêu đề | Mô tả"} name="steps" required={!useClaude} />
      <Textarea label="Vai trò và lợi ích" helper={useClaude ? "Có thể để trống nếu đã mô tả trong phần giải pháp." : "Mỗi dòng theo mẫu Tiêu đề | Mô tả"} name="benefits" required={!useClaude} />
      <Input label="Video MP4" helper="Tối đa 100 MB. Bỏ trống nếu dùng đường dẫn bên dưới." name="video" type="file" accept="video/mp4,.mp4" />
      <Input label="Hoặc đường dẫn HTTPS đến MP4" name="videoUrl" type="url" />
      <Button type="submit" disabled={busy}>{useClaude ? (busy ? "Claude đang xử lý…" : "Gửi và đăng bằng Claude") : (busy ? "Đang gửi…" : "Gửi duyệt")}</Button>
      {message && <p role="status" className="text-body">{message}</p>}
      {publishedPath && <Link href={publishedPath} className="font-medium text-primary hover:underline">Mở demo vừa đăng</Link>}
    </form>
  );
}

export function DemoReview() {
  const [token, setToken] = useState("");
  const [demos, setDemos] = useState<Demo[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Thao tác chưa thành công.");
    } finally {
      setBusy(false);
    }
  }

  async function showVideo(url: string) {
    if (!url.startsWith(endpoint)) {
      setPreview(url);
      return;
    }
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error("Không tải được video.");
    setPreview(URL.createObjectURL(await response.blob()));
  }

  return (
    <div className="flex flex-col gap-4">
      <form className="flex max-w-narrow flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        void run(async () => setDemos(await request(endpoint, { headers })));
      }}>
        <Input label="Mã quản trị" type="password" value={token} onChange={(event) => setToken(event.target.value)} required />
        <Button type="submit" disabled={busy}>Xem demo chờ duyệt</Button>
      </form>
      {message && <p role="status" className="text-body">{message}</p>}
      {demos?.length === 0 && <p className="text-body">Không có demo chờ duyệt.</p>}
      {preview && <video className="w-full rounded-lg" controls src={preview} />}
      {demos?.map((demo) => (
        <article key={demo.slug} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6">
          <h2 className="text-h2">{demo.title}</h2>
          <p className="text-body">{demo.summary}</p>
          <p className="text-caption">{DEMO_DOMAINS.find((domain) => domain.key === demo.domain)?.label} · {demo.source.name} → {demo.targets[0]?.name}</p>
          <NumberedTiles items={demo.steps} />
          <NumberedTiles items={demo.benefits} />
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" disabled={busy} onClick={() => void run(() => showVideo(demo.slides[0].video))}>Xem video</Button>
            <Button disabled={busy} onClick={() => void run(async () => {
              await request(endpoint, { method: "PATCH", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ slug: demo.slug }) });
              setDemos((current) => current?.filter((item) => item.slug !== demo.slug) ?? []);
              setPreview("");
              setMessage("Đã xuất bản demo.");
            })}>Duyệt và xuất bản</Button>
          </div>
        </article>
      ))}
    </div>
  );
}
