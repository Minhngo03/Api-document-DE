"use client";
/**
 * Bộ lọc demo trên header (khu /demo/): Base 3.0 / 1.0 · Từ khoá · Phần mềm nguồn · Tích hợp với.
 * Header thấp nên dùng control gọn, nhãn ẩn cho screen reader. Hai ô chọn app có tìm kiếm (AppCombobox).
 */
import { Search } from "lucide-react";
import { Button } from "@/components/ui";
import { versionLabel } from "@/lib/format";
import { DEMO_DOMAINS } from "@/lib/demos";
import type { Version } from "@/lib/schema";
import { AppCombobox, type ComboGroup } from "./AppCombobox";
import { useDemoFilter } from "./DemoFilterProvider";

const VERSIONS: Version[] = ["3.0", "1.0"];
const DOMAIN_OPTIONS: ComboGroup[] = [{ label: "Nghiệp vụ", options: DEMO_DOMAINS.map((domain) => domain.label) }];

export function DemoHeaderFilter() {
  const { q, f, setQ, setSource, setTarget, setDomain, setVersion, bases, externals, miniapps } = useDemoFilter();

  /** Nhóm lựa chọn: Base / hệ thống ngoài; bỏ app đã chọn ở ô còn lại. */
  const groups = (exclude: string): ComboGroup[] => [
    { label: f.version ? `Hệ thống ${versionLabel(f.version)}` : "Hệ thống Base (3.0 và 1.0)", options: bases.filter((n) => n !== exclude) },
    { label: "Miniapp", options: miniapps.filter((n) => n !== exclude) },
    { label: "Hệ thống ngoài", options: externals.filter((n) => n !== exclude) },
  ];

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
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
        <div role="group" aria-label="Phiên bản Base (bấm lại để bỏ chọn)" title="Bấm lại để xem mọi phiên bản" className="flex h-control-md shrink-0 items-center gap-1 self-start rounded-md border border-border-strong bg-surface p-1">
          {VERSIONS.map((v) => (
            <Button key={v} size="sm" variant={v === f.version ? "primary" : "ghost"} aria-pressed={v === f.version} onClick={() => setVersion(v)} className="h-full">
              {versionLabel(v)}
            </Button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Bộ lọc demo" className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
        <AppCombobox label="Nghiệp vụ" allLabel="Nghiệp vụ"
          value={DEMO_DOMAINS.find((domain) => domain.key === f.domain)?.label ?? ""}
          onChange={(label) => setDomain(DEMO_DOMAINS.find((domain) => domain.label === label)?.key ?? "")}
          groups={DOMAIN_OPTIONS} className="col-span-2 min-w-0 sm:col-span-1" />
        <AppCombobox label="Phần mềm nguồn" allLabel="Phần mềm nguồn" value={f.source} onChange={setSource} groups={groups(f.target)} className="min-w-0" />
        <AppCombobox label="Tích hợp với" allLabel="Tích hợp với" value={f.target} onChange={setTarget} groups={groups(f.source)} className="min-w-0" />
      </div>
    </div>
  );
}
