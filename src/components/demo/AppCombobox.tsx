"use client";
/**
 * Ô chọn app có tìm kiếm (Phần mềm nguồn / Tích hợp với trên header khu Demo).
 * - Bấm mở danh sách, gõ để lọc (không cần dấu), ↑ ↓ chọn, Enter xác nhận, Esc đóng.
 * - Các lựa chọn chia nhóm (Hệ thống Base / Hệ thống ngoài), nhóm tách bằng viền — theo quy chuẩn Dropdown của kit.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn, controlClass } from "@/components/ui";
import { norm } from "@/lib/search";

export type ComboGroup = { label: string; options: string[] };
type Props = { label: string; allLabel: string; value: string; onChange: (v: string) => void; groups: ComboGroup[]; className?: string };

export function AppCombobox({ label, allLabel, value, onChange, groups, className }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Danh sách sau lọc; mục đầu là "tất cả" (value ""), chỉ hiện khi chưa gõ.
  const shown = useMemo(() => {
    const t = norm(q.trim());
    return groups
      .map((g) => ({ ...g, options: g.options.filter((o) => !t || norm(o).includes(t)) }))
      .filter((g) => g.options.length);
  }, [groups, q]);
  const flat = useMemo(() => [...(q ? [] : [""]), ...shown.flatMap((g) => g.options)], [shown, q]);

  useEffect(() => {
    if (!open) return;
    setQ("");
    const onDown = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open]);
  // Chưa gõ: đặt con trỏ ở mục đang chọn. Đang gõ: ưu tiên app có một từ bắt đầu bằng chữ đã gõ ("sheet" → Google Sheets, không phải Timesheets).
  useEffect(() => {
    const t = norm(q.trim());
    if (!t) { setCursor(Math.max(0, flat.indexOf(value))); return; }
    const best = flat.findIndex((o) => norm(o).split(/[\s()_-]+/).some((w) => w.startsWith(t)));
    setCursor(Math.max(0, best));
  }, [q, open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`)?.scrollIntoView({ block: "nearest" }); }, [cursor]);

  const pick = (v: string) => { onChange(v); setOpen(false); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => (flat.length ? (c + 1) % flat.length : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => (flat.length ? (c - 1 + flat.length) % flat.length : 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (flat[cursor] !== undefined) pick(flat[cursor]); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
  };

  const optId = (i: number) => `${id}-opt-${i}`;
  const row = (v: string, text: string, i: number) => (
    <div
      key={`${i}-${v}`}
      id={optId(i)}
      role="option"
      aria-selected={v === value}
      data-idx={i}
      onMouseMove={() => setCursor(i)}
      onMouseDown={(e) => { e.preventDefault(); pick(v); }}
      className={cn(
        "flex min-h-control-sm cursor-pointer items-center gap-2 rounded-md px-3 text-body",
        i === cursor ? "bg-surface-hover" : "",
        v === value ? "font-medium text-primary" : "text-text",
      )}
    >
      <span className="min-w-0 flex-1 truncate">{text}</span>
      {v === value && <Check size={16} aria-hidden="true" className="shrink-0" />}
    </div>
  );

  let i = q ? 0 : 1;
  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={value ? `${label}: ${value}` : label}
        title={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); setOpen(true); } }}
        className={cn(controlClass(), "flex h-control-md items-center gap-2 text-left", value && "pr-12")}
      >
        <span className="min-w-0 flex-1 truncate">{value || allLabel}</span>
        <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-text-muted transition-transform duration-base", open && "rotate-180")} />
      </button>
      {value && (
        <button
          type="button"
          aria-label={`Bỏ chọn ${label}`}
          onClick={() => onChange("")}
          className="absolute right-8 top-1/2 flex -translate-y-1/2 items-center rounded-sm text-text-muted hover:text-text"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="absolute left-0 right-0 top-full z-dropdown mt-1 flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-md">
          <label className="flex h-control-md items-center gap-2 border-b border-border px-3 text-text-muted">
            <Search size={16} aria-hidden="true" className="shrink-0" />
            <input
              ref={inputRef}
              autoFocus
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={flat.length ? optId(cursor) : undefined}
              aria-label={`Tìm ${label.toLowerCase()}`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKey}
              placeholder="Gõ để tìm app…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-muted"
            />
          </label>
          <div ref={listRef} id={`${id}-list`} role="listbox" aria-label={label} className="flex max-h-results flex-col overflow-y-auto p-1">
            {!q && row("", allLabel, 0)}
            {shown.map((g) => (
              <div key={g.label} role="group" aria-label={g.label} className="flex flex-col border-t border-border pt-1 first:border-t-0">
                <div className="px-3 py-1 text-caption font-medium text-text-secondary">{g.label}</div>
                {g.options.map((o) => row(o, o, i++))}
              </div>
            ))}
            {flat.length === 0 && <p className="px-3 py-4 text-center text-body text-text-secondary">Không có app khớp “{q}”.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
