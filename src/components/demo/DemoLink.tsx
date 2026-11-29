"use client";
/** Ô hiển thị link bản demo: xem link, mở tab mới, sao chép. Dùng ở header và trang chi tiết demo. */
import { Copy, ExternalLink, Link2 } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { copyText } from "@/components/api/CodeBlock";

export function DemoLink({ href, className }: { href?: string; className?: string }) {
  const shown = href?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <div className={cn("flex h-control-md min-w-0 items-center gap-2 rounded-md border border-border-strong bg-surface pl-3 pr-1", className)}>
      <Link2 size={16} aria-hidden="true" className="shrink-0 text-text-muted" />
      <span className="shrink-0 text-caption font-medium text-text-secondary">Link demo</span>
      {href ? (
        <>
          <a href={href} target="_blank" rel="noopener noreferrer" title={href} className="min-w-0 flex-1 truncate font-mono text-caption text-primary hover:underline">
            {shown}
          </a>
          <Button variant="ghost" size="sm" aria-label="Sao chép link demo" icon={<Copy size={16} />} onClick={() => copyText(href)} />
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Mở demo trong tab mới" className="flex size-control-sm shrink-0 items-center justify-center rounded-md text-text hover:bg-surface-hover">
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </>
      ) : (
        <span className="min-w-0 flex-1 truncate text-caption text-text-muted">Chọn một demo để xem link</span>
      )}
    </div>
  );
}
