"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";

/** Sao chép văn bản; báo bằng toast (một cơ chế thông báo duy nhất). */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Đã sao chép");
  } catch {
    toast.error("Trình duyệt chưa cho phép sao chép");
  }
}

export function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
  return (
    <Button variant="secondary" size="sm" icon={<Copy size={16} />} onClick={() => copyText(text)}>
      {label}
    </Button>
  );
}

/** Khối mã: thanh tiêu đề + nút Sao chép + nội dung cuộn. */
export function CodeBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-bg px-4 py-2">
        <span className="text-caption font-medium text-text-secondary">{label}</span>
        <CopyButton text={text} />
      </div>
      <pre className="max-h-results overflow-auto bg-surface-hover p-4 font-mono text-caption text-text">{text}</pre>
    </div>
  );
}
