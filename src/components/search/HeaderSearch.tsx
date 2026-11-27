"use client";
/**
 * Thanh tìm kiếm ở header: MỘT ô tìm tổng (không còn bộ lọc rời).
 * - Tìm không cần gõ dấu, nhiều từ, xếp hạng theo tên, tô sáng chỗ khớp.
 * - ↑ ↓ chọn, Enter mở, Esc đóng; "/" hoặc Ctrl+K để vào ô tìm.
 * - Từ khoá được ghi lên URL (?q=).
 * - Tìm theo endpoint ("/user/create") và lọc method gõ in hoa ("POST user") — xem lib/search.ts.
 * - Bấm vào ô khi chưa gõ gì: hiện các API xem gần đây (lib/recent.ts).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button, Skeleton, cn } from "@/components/ui";
import { apiHref, KIND_LABEL, KIND_TONE, segVersion } from "@/lib/format";
import { clearRecent, pushRecent, readRecent, type RecentKey } from "@/lib/recent";
import { highlight, isActive, search, tokensOf, type Filters, type Indexed } from "@/lib/search";
import type { Version } from "@/lib/schema";
import { useSearchIndex } from "./SearchProvider";

type AppOpt = { version: Version; slug: string; name: string };
const MAX_ROWS = 50;
const TONE_CLASS = {
  success: "bg-success-subtle text-success",
  info: "bg-info-subtle text-info",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  neutral: "bg-surface-hover text-text-secondary",
  primary: "bg-primary-subtle text-primary",
} as const;

export function HeaderSearch({ apps }: { apps: AppOpt[] }) {
  const { index, status } = useSearchIndex();
  const router = useRouter();
  const pathname = usePathname();
  const [f, setF] = useState<Filters>({ q: "", version: "", app: "" });
  const setQ = (q: string) => setF({ q, version: "", app: "" });
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const appName = useMemo(() => new Map(apps.map((a) => [`${a.version}/${a.slug}`, a.name])), [apps]);

  // Khởi tạo từ URL
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get("q") || "");
  }, []);

  // Ghi trạng thái lên URL (giữ khi chuyển trang)
  useEffect(() => {
    const p = new URLSearchParams();
    if (f.q) p.set("q", f.q);
    const s = p.toString();
    window.history.replaceState(window.history.state, "", window.location.pathname + (s ? "?" + s : "") + window.location.hash);
  }, [f, pathname]);

  // Đóng danh sách khi chuyển trang
  useEffect(() => setOpen(false), [pathname]);

  // API xem gần đây: mở trang chi tiết /vX/<app>/<api>/ thì ghi vào lịch sử.
  const [recent, setRecent] = useState<RecentKey[]>([]);
  useEffect(() => {
    const [, seg, a, id] = pathname.split("/");
    const v = segVersion(seg ?? "");
    setRecent(v && a && id ? pushRecent({ v, a, id }) : readRecent());
  }, [pathname]);
  const recentRows = useMemo(() => {
    const byKey = new Map(index.map((e) => [`${e.v}/${e.a}/${e.id}`, e]));
    return recent.map((r) => byKey.get(`${r.v}/${r.a}/${r.id}`)).filter((e): e is Indexed => !!e);
  }, [index, recent]);

  const { results, relaxed } = useMemo(() => (status === "ready" ? search(index, f) : { results: [], relaxed: false }), [index, f, status]);
  const showRecent = !f.q && status === "ready" && recentRows.length > 0;
  const rows = showRecent ? recentRows : results.slice(0, MAX_ROWS);
  const toks = useMemo(() => tokensOf(f.q), [f.q]);
  const active = isActive(f);

  useEffect(() => setCursor(0), [f.q]);

  // Phím tắt toàn cục
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); inputRef.current?.focus(); inputRef.current?.select(); setOpen(true); }
      else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); inputRef.current?.focus(); inputRef.current?.select(); setOpen(true); }
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (wrapRef.current && !wrapRef.current.contains(t) && !t.closest("[data-search-panel]")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, []);

  // Giữ dòng đang chọn trong vùng nhìn thấy
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const go = useCallback((i: number) => {
    const e = rows[i];
    if (!e) return;
    setOpen(false);
    router.push(apiHref(e.v, e.a, e.id));
  }, [rows, router]);

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setCursor((c) => (rows.length ? (c + 1) % rows.length : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => (rows.length ? (c - 1 + rows.length) % rows.length : 0)); }
    else if (e.key === "Enter") { if (open && rows.length) { e.preventDefault(); go(cursor); } }
    else if (e.key === "Escape") { if (open) setOpen(false); else if (f.q) setQ(""); }
  };

  const clearAll = () => { setQ(""); setOpen(false); inputRef.current?.focus(); };

  return (
    <div ref={wrapRef} className="relative flex min-w-0 flex-1 items-center">
      {/* Ô tìm */}
      <label className="flex h-control-md w-full min-w-0 items-center gap-2 rounded-md border border-border-strong bg-surface px-3 text-text-muted focus-within:border-focus-ring">
        <Search size={16} aria-hidden="true" className="shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={f.q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onInputKey}
          placeholder="Tìm API theo tên, endpoint, nhóm…"
          aria-label="Tìm API"
          aria-expanded={open}
          aria-controls="search-results"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-muted"
        />
        <kbd className="hidden rounded-sm border border-border px-1 text-caption lg:inline">/</kbd>
      </label>

      {/* Kết quả */}
      {open && (active || showRecent) && mounted && createPortal(
        <div className="pointer-events-none fixed inset-x-0 top-header z-dropdown md:pl-sidebar">
         <div className="mx-auto max-w-content px-4 pt-2 md:px-6">
        <div
          id="search-results"
          role="listbox"
          data-search-panel
          ref={listRef}
          className="pointer-events-auto max-h-results overflow-y-auto rounded-lg border border-border bg-surface shadow-md"
        >
          {status === "loading" && (
            <div className="flex flex-col gap-2 p-4" role="status" aria-label="Đang tải danh sách API">
              <Skeleton className="h-control-md w-full" /><Skeleton className="h-control-md w-full" />
            </div>
          )}
          {status === "error" && <p className="p-6 text-center text-body text-danger" role="alert">Không tải được chỉ mục tìm kiếm. Hãy tải lại trang.</p>}
          {status === "ready" && (
            <>
              {showRecent ? (
                <div className="sticky top-0 flex items-center justify-between border-b border-border bg-bg px-4 py-1 text-caption text-text-secondary">
                  <span>Xem gần đây · gõ để tìm, vd <span className="font-mono">/user/create</span> hoặc <span className="font-mono">POST user</span></span>
                  <Button variant="link" size="sm" onClick={() => setRecent(clearRecent())}>Xóa lịch sử</Button>
                </div>
              ) : (
                <div className="sticky top-0 border-b border-border bg-bg px-4 py-2 text-caption text-text-secondary">
                  {relaxed && rows.length > 0 && "Không có API khớp đủ mọi từ · hiện kết quả khớp một phần · "}
                  {results.length} kết quả{results.length > rows.length && ` · hiện ${rows.length} đầu, gõ thêm để thu hẹp`}
                </div>
              )}
              {rows.length === 0 ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <p className="text-body text-text-secondary">Không có API khớp.</p>
                  <Button variant="secondary" size="sm" onClick={clearAll}>Xóa từ khoá</Button>
                </div>
              ) : (
                rows.map((e, i) => (
                  <Link
                    key={`${e.v}/${e.a}/${e.id}`}
                    href={apiHref(e.v, e.a, e.id)}
                    role="option"
                    aria-selected={i === cursor}
                    data-idx={i}
                    onMouseMove={() => setCursor(i)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-start gap-3 border-b border-border px-4 py-3 last:border-b-0",
                      i === cursor ? "bg-primary-subtle" : "hover:bg-surface-hover",
                    )}
                  >
                    <span className={cn("mt-1 inline-block min-w-12 shrink-0 rounded-sm px-2 text-center text-caption font-medium", TONE_CLASS[e.t === "guide" ? "neutral" : KIND_TONE[e.k]])}>
                      {e.t === "guide" ? "Guide" : KIND_LABEL[e.k]}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-body font-medium text-text">
                        {highlight(e.n, toks).map((p, k) => (p.hit ? <mark key={k} className="rounded-sm bg-warning-subtle text-text">{p.text}</mark> : <span key={k}>{p.text}</span>))}
                      </span>
                      <span className="truncate font-mono text-caption text-text-muted">
                        {e.u ? (
                          <>
                            {e.m && `${e.m} `}
                            {highlight(e.u, toks).map((p, k) => (p.hit ? <mark key={k} className="rounded-sm bg-warning-subtle text-text">{p.text}</mark> : <span key={k}>{p.text}</span>))}
                            {e.g && ` · ${e.g}`}
                          </>
                        ) : e.g || "Tài liệu hướng dẫn"}
                      </span>
                    </span>
                    <span className="mt-1 shrink-0 text-caption text-text-muted">{appName.get(`${e.v}/${e.a}`)} · {e.v}</span>
                  </Link>
                ))
              )}
              {rows.length > 0 && (
                <div className="sticky bottom-0 border-t border-border bg-bg px-4 py-2 text-caption text-text-muted">
                  <kbd className="rounded-sm border border-border-strong bg-surface px-1">↑</kbd> <kbd className="rounded-sm border border-border-strong bg-surface px-1">↓</kbd> chọn ·{" "}
                  <kbd className="rounded-sm border border-border-strong bg-surface px-1">Enter</kbd> mở · <kbd className="rounded-sm border border-border-strong bg-surface px-1">Esc</kbd> đóng
                </div>
              )}
            </>
          )}
        </div>
         </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
