"use client";
/** Danh sách demo chia theo nghiệp vụ, lọc theo bộ lọc trên header (DemoFilterProvider). */
import { useMemo } from "react";
import { X } from "lucide-react";
import { Badge, Button, EmptyState } from "@/components/ui";
import { DEMO_DOMAINS, groupByDomain, searchDemos, type Demo } from "@/lib/demos";
import { versionLabel } from "@/lib/format";
import { DemoCard } from "./DemoCard";
import { useDemoFilter } from "./DemoFilterProvider";

export function DemoList({ demos }: { demos: Demo[] }) {
  const { q, f, filtered, reset } = useDemoFilter();
  const rows = useMemo(() => searchDemos(q, f, demos), [q, f, demos]);
  const groups = useMemo(() => groupByDomain(rows), [rows]);

  const active = [DEMO_DOMAINS.find((domain) => domain.key === f.domain)?.label, f.source && `nguồn: ${f.source}`, f.target && `tích hợp với: ${f.target}`, q && `từ khoá: “${q}”`].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-h-control-sm flex-wrap items-center justify-between gap-3">
        <p className="text-caption text-text-secondary" aria-live="polite">
          {rows.length} demo {f.version ? versionLabel(f.version) : "(mọi phiên bản)"}{active ? ` · ${active}` : ""} · đổi bộ lọc trên thanh tìm kiếm phía trên
        </p>
        {filtered && <Button variant="ghost" size="sm" icon={<X size={16} />} onClick={reset}>Bỏ lọc</Button>}
      </div>

      {groups.length ? (
        groups.map((g) => (
          <section key={g.key} className="flex flex-col gap-3" aria-labelledby={`domain-${g.key}`}>
            <div className="flex flex-col gap-1">
              <h3 id={`domain-${g.key}`} className="flex items-center gap-2 text-h3">
                {g.label} <Badge tone="neutral" dot={false}>{g.demos.length}</Badge>
              </h3>
              <p className="text-body text-text-secondary">{g.desc}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {g.demos.map((d) => <DemoCard key={d.slug} demo={d} />)}
            </div>
          </section>
        ))
      ) : (
        <EmptyState
          title={filtered ? "Chưa có demo cho lựa chọn này" : (f.version ? `Chưa có demo cho ${versionLabel(f.version)}` : "Chưa có demo")}
          description={filtered ? "Thử chọn phần mềm khác, đổi từ khoá hoặc đổi phiên bản." : "Các demo tích hợp cho phiên bản này sẽ được thêm vào đây."}
          action={filtered ? <Button variant="secondary" onClick={reset}>Bỏ lọc</Button> : undefined}
        />
      )}
    </div>
  );
}
