"use client";
/**
 * Tabs — gạch chân dưới tab đang chọn. Không quá 6 tab. Điều khiển bằng state (value/onChange);
 * có đủ role tablist/tab/tabpanel, mũi tên trái/phải + Home/End để chuyển tab.
 *
 *   const [tab, setTab] = useState("info");
 *   <Tabs label="Chi tiết đơn hàng" value={tab} onChange={setTab}
 *         tabs={[{ id: "info", label: "Thông tin" }, { id: "history", label: "Lịch sử", count: 12 }]} />
 *   <TabPanel id="info" value={tab}>...</TabPanel>
 *   <TabPanel id="history" value={tab}>...</TabPanel>
 *
 * Có thể truyền <Tabs> vào prop `tabs` của PageHeader. id của tab phải duy nhất trong trang.
 * Tab là đường dẫn riêng (mỗi tab một URL): dùng thẻ <a>/Link kèm aria-current thay vì component này.
 */
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "./cn";

export type TabItem = { id: string; label: string; count?: number; disabled?: boolean };

export function Tabs({
  tabs, value, onChange, label, className,
}: { tabs: TabItem[]; value: string; onChange: (id: string) => void; label: string; className?: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((t) => !t.disabled);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = enabled.findIndex((t) => t.id === value);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next === null) return;
    e.preventDefault();
    const id = enabled[next].id;
    onChange(id);
    refs.current[id]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={cn("flex gap-6 overflow-x-auto overflow-y-hidden border-b border-border", className)}>
      {tabs.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el; }}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`panel-${t.id}`}
            tabIndex={selected ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
            className={cn(
              "-mb-px inline-flex h-control-md shrink-0 items-center gap-2 whitespace-nowrap border-b-2 text-body font-medium",
              selected ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text",
              "disabled:cursor-not-allowed disabled:text-text-disabled",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="text-caption text-text-muted">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Nội dung của một tab. Chỉ hiện khi id trùng value. */
export function TabPanel({ id, value, children, className }: { id: string; value: string; children: ReactNode; className?: string }) {
  if (id !== value) return null;
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} tabIndex={0} className={className}>
      {children}
    </div>
  );
}
