import type { ReactNode } from "react";
import { Archive, Boxes, Code, Rocket } from "lucide-react";

export type Stat = { label: string; value: string; hint: string; icon: ReactNode };

/** Hàng thẻ số liệu ở đầu trang tổng quan (mẫu Dashboard: KPI row). */
export function StatCards({ items }: { items: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {items.map((s) => (
        <div key={s.label} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-caption font-medium text-text-secondary">{s.label}</span>
            <span className="text-h1 tabular-nums text-text">{s.value}</span>
            <span className="text-caption text-text-muted">{s.hint}</span>
          </div>
          <span aria-hidden="true" className="flex size-control-lg shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">{s.icon}</span>
        </div>
      ))}
    </div>
  );
}

/** Icon dùng cho từng thẻ, để trang chỉ cần truyền số liệu. */
export const STAT_ICON = {
  total: <Code size={20} />,
  apps: <Boxes size={20} />,
  v3: <Rocket size={20} />,
  v1: <Archive size={20} />,
};
