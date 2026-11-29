"use client";
/**
 * Bộ lọc demo trên header (khu /demo/): Base 3.0 / 1.0 · Từ khoá · Phần mềm nguồn · Tích hợp với.
 * Header thấp nên dùng control gọn, nhãn ẩn cho screen reader. Hai ô chọn app có tìm kiếm (AppCombobox).
 */
import { Search } from "lucide-react";
import { Button } from "@/components/ui";
import { versionLabel } from "@/lib/format";
import type { Version } from "@/lib/schema";
import { AppCombobox, type ComboGroup } from "./AppCombobox";
import { useDemoFilter } from "./DemoFilterProvider";

const VERSIONS: Version[] = ["3.0", "1.0"];

export function DemoHeaderFilter() {
  const { q, f, setQ, setSource, setTarget, setVersion, bases, externals, miniapps } = useDemoFilter();

  /** Nhóm lựa chọn: Base / hệ thống ngoài; bỏ app đã chọn ở ô còn lại. */
  const groups = (exclude: string): ComboGroup[] => [
    { label: f.version ? `Hệ thống ${versionLabel(f.version)}` : "Hệ thống Base (3.0 và 1.0)", options: bases.filter((n) => n !== exclude) },
    { label: "Miniapp", options: miniapps.filter((n) => n !== exclude) },
    { label: "Hệ thống ngoài", options: externals.filter((n) => n !== exclude) },
  ];

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <div role="group" aria-label="Phiên bản Base (bấm lại để bỏ chọn)" title="Bấm lại để xem mọi phiên bản" className="hidden h-control-md shrink-0 items-center gap-1 rounded-md border border-border-strong bg-surface p-1 md:flex">
        {VERSIONS.map((v) => (
          <Button key={v} size="sm" variant={v === f.version ? "primary" : "ghost"} aria-pressed={v === f.version} onClick={() => setVersion(v)} className="h-full">
            {versionLabel(v)}
          </Button>
        ))}
      </div>
      <label className="flex h-control-md min-w-0 flex-1 items-center gap-2 rounded-md border border-border-strong bg-surface px-3 text-text-muted focus-within:border-focus-ring">
        <Search size={16} aria-hidden="true" className="shrink-0" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm demo theo từ khoá, vd: hoá đơn, UNC…"
          aria-label="Tìm demo theo từ khoá"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-muted"
        />
      </label>
      <AppCombobox label="Phần mềm nguồn" allLabel="Phần mềm nguồn: tất cả" value={f.source} onChange={setSource} groups={groups(f.target)} className="hidden w-1/5 shrink-0 lg:block" />
      <AppCombobox label="Tích hợp với" allLabel="Tích hợp với: tất cả" value={f.target} onChange={setTarget} groups={groups(f.source)} className="hidden w-1/5 shrink-0 lg:block" />
    </div>
  );
}
