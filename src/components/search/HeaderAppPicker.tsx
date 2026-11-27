"use client";
/**
 * Bộ chọn ở header, nằm cạnh ô tìm:
 * - Nút Base 3.0 / Base 1.0: chọn phiên bản để đổi danh sách app bên cạnh.
 * - Dropdown app: liệt kê các app của phiên bản đang chọn; bấm một app là mở ngay trang API của app đó.
 * Phiên bản/app mặc định lấy theo URL đang xem (/v1/..., /v3/<app>/...).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { appHref, segVersion, versionLabel } from "@/lib/format";
import type { Version } from "@/lib/schema";

export type PickerApp = { version: Version; slug: string; name: string; count: number };

const VERSIONS: Version[] = ["3.0", "1.0"];

export function HeaderAppPicker({ apps }: { apps: PickerApp[] }) {
  const pathname = usePathname();
  const [, seg, slug] = pathname.split("/");
  const urlVersion = segVersion(seg ?? "");
  const currentSlug = urlVersion ? slug || "" : "";

  const [version, setVersion] = useState<Version>(urlVersion ?? "3.0");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Theo URL: đổi trang thì đồng bộ phiên bản và đóng dropdown.
  useEffect(() => {
    if (urlVersion) setVersion(urlVersion);
    setOpen(false);
  }, [pathname, urlVersion]);

  // Bấm ra ngoài hoặc Esc thì đóng.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
  }, [open]);

  const list = useMemo(() => apps.filter((a) => a.version === version), [apps, version]);
  const current = urlVersion === version ? list.find((a) => a.slug === currentSlug) : undefined;

  return (
    <div className="hidden shrink-0 items-center gap-3 md:flex">
      {/* Chọn phiên bản */}
      <div role="group" aria-label="Phiên bản API" className="flex h-control-md items-center gap-1 rounded-md border border-border-strong bg-surface p-1">
        {VERSIONS.map((v) => (
          <Button
            key={v}
            size="sm"
            variant={v === version ? "primary" : "ghost"}
            aria-pressed={v === version}
            onClick={() => { setVersion(v); setOpen(true); }}
            className="h-full"
          >
            {versionLabel(v)}
          </Button>
        ))}
      </div>

      {/* Chọn app → mở trang API của app */}
      <div ref={wrapRef} className="relative">
        <Button
          variant="secondary"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls="header-app-list"
          onClick={() => setOpen((o) => !o)}
          className="w-sidebar justify-between"
        >
          <span className={cn("truncate", !current && "text-text-muted")}>{current ? current.name : `Chọn app ${versionLabel(version)}`}</span>
          <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-text-muted transition-transform duration-base", open && "rotate-180")} />
        </Button>

        {open && (
          <div
            id="header-app-list"
            role="listbox"
            aria-label={`Danh sách app ${versionLabel(version)}`}
            className="absolute right-0 top-full z-dropdown mt-1 flex max-h-results w-sidebar flex-col overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-md"
          >
            <div className="px-3 py-2 text-caption text-text-secondary">{list.length} app · {versionLabel(version)}</div>
            {list.length === 0 ? (
              <p className="px-3 py-4 text-center text-body text-text-secondary">Phiên bản này chưa có app nào.</p>
            ) : (
              list.map((a) => {
                const selected = current?.slug === a.slug;
                return (
                  <Link
                    key={a.slug}
                    href={appHref(a.version, a.slug)}
                    role="option"
                    aria-selected={selected}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex min-h-control-sm items-center gap-2 rounded-md px-3 text-body",
                      selected ? "bg-primary-subtle font-medium text-primary" : "text-text hover:bg-surface-hover",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{a.name}</span>
                    {selected ? <Check size={16} aria-hidden="true" /> : <span className="text-caption text-text-muted tabular-nums">{a.count}</span>}
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
