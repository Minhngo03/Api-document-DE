"use client";
/**
 * Shell chuẩn của team (từ .frontend/stacks/nextjs-tailwind/AppShell.tsx): Sidebar (logo + menu cha–con) + Header + Content.
 * Mở rộng so với template:
 * - Logo nằm trong sidebar; header chỉ còn ô tìm (`headerCenter`) và `headerRight`.
 * - Menu cha–con: item có `children` thì bấm mũi tên để mở/đóng; cha luôn có icon, con không cần icon và có thể có `count`.
 * - Ô "Lọc menu" đầu sidebar: gõ là lọc mục con theo tên (không cần dấu), nhóm cha có kết quả tự mở.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ListFilter, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { norm } from "@/lib/search";

// icon truyền dạng phần tử (<Users size={20} />), KHÔNG truyền component — Server Component không gửi được hàm sang Client Component.
export type NavItem = { label: string; href: string; icon?: ReactNode; count?: number; children?: NavItem[] };
export type NavGroup = { title?: string; items: NavItem[] };

type Props = {
  brand: { name: string; logoSrc: string; href: string };
  nav: NavGroup[];
  headerCenter?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
};

const STORAGE_KEY = "sidebar-collapsed";

export function AppShell({ brand, nav, headerCenter, headerRight, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState("");
  const pathname = usePathname();
  const demoHeader = pathname === "/demo" || pathname.startsWith("/demo/");

  // Lọc menu: mục cha khớp tên thì giữ cả nhóm; không thì chỉ giữ mục con khớp. Đang lọc thì mọi nhóm còn lại đều mở.
  const q = norm(filter.trim());
  const shownNav = useMemo<NavGroup[]>(() => {
    if (!q) return nav;
    return nav.map((g) => ({
      ...g,
      items: g.items.flatMap((it) => {
        if (norm(it.label).includes(q)) return [it];
        const kids = it.children?.filter((c) => norm(c.label).includes(q));
        return kids?.length ? [{ ...it, children: kids }] : [];
      }),
    })).filter((g) => g.items.length);
  }, [nav, q]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(STORAGE_KEY) === "1"); } catch {}
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);
  // Tự mở nhóm cha chứa trang đang xem.
  useEffect(() => {
    for (const g of nav) for (const it of g.items) {
      if (it.children && isActive(it.href)) setOpen((o) => (o[it.href] ? o : { ...o, [it.href]: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  // Menu dài (40+ app): tự cuộn tới mục đang xem.
  useEffect(() => {
    const t = setTimeout(() => document.querySelector('aside [aria-current="page"]')?.scrollIntoView({ block: "nearest" }), 0);
    return () => clearTimeout(t);
  }, [pathname, open]);

  const toggle = () => {
    setCollapsed((c) => {
      try { localStorage.setItem(STORAGE_KEY, c ? "0" : "1"); } catch {}
      return !c;
    });
  };

  const rowBase = "flex min-h-control-md items-center gap-3 rounded-md px-3 text-body";
  const rowTone = (active: boolean) => (active ? "bg-primary-subtle font-medium text-primary" : "text-text-secondary hover:bg-surface-hover");

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Overlay mobile */}
      {mobileOpen && <div className="fixed inset-0 z-sidebar bg-overlay md:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar: logo + menu + nút thu gọn */}
      <aside
        className={[
          "fixed bottom-0 left-0 top-0 z-sidebar flex flex-col overflow-hidden border-r border-border bg-surface",
          "transition-all duration-base",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        ].join(" ")}
      >
        <div className={["flex h-header shrink-0 items-center border-b border-border px-3", collapsed ? "justify-center" : ""].join(" ")}>
          <Link href={brand.href} title={brand.name} className="flex min-w-0 items-center gap-2 text-h3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logoSrc} alt="" className="size-8 shrink-0 rounded-md object-contain" />
            {!collapsed && <span className="truncate">{brand.name}</span>}
          </Link>
        </div>

        {!collapsed && (
          <div className="shrink-0 px-3 pt-3">
            <label className="flex h-control-sm items-center gap-2 rounded-md border border-border-strong bg-surface px-2 text-text-muted focus-within:border-focus-ring">
              <ListFilter size={16} aria-hidden="true" className="shrink-0" />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape") setFilter(""); }}
                placeholder="Lọc app, menu…"
                aria-label="Lọc menu"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-muted"
              />
              {filter && (
                <button type="button" aria-label="Xóa bộ lọc" onClick={() => setFilter("")} className="flex shrink-0 items-center rounded-sm hover:text-text">
                  <X size={16} />
                </button>
              )}
            </label>
          </div>
        )}

        <nav aria-label="Danh mục" className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
          {q && shownNav.length === 0 && <p className="px-3 py-2 text-caption text-text-muted">Không có mục nào khớp “{filter.trim()}”.</p>}
          {shownNav.map((group, i) => (
            <div key={i} className="flex flex-col gap-1">
              {group.title && !collapsed && <span className="px-3 text-caption font-medium text-text-muted">{group.title}</span>}
              {group.items.map((it) => {
                const active = isActive(it.href);
                const kids = it.children;
                const expanded = !!kids && !collapsed && (!!q || !!open[it.href]);
                const label = (
                  <>
                    {it.icon ?? (collapsed ? <span className="text-caption font-medium">{it.label.slice(0, 2).toUpperCase()}</span> : null)}
                    {!collapsed && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
                  </>
                );
                return (
                  <div key={it.href} className="flex flex-col gap-1">
                    <div className="flex items-center">
                      <Link
                        href={it.href}
                        title={collapsed ? it.label : undefined}
                        aria-current={active && !kids ? "page" : undefined}
                        onClick={() => kids && setOpen((o) => ({ ...o, [it.href]: true }))}
                        className={[rowBase, "min-w-0 flex-1", rowTone(active), collapsed ? "justify-center px-0" : ""].join(" ")}
                      >
                        {label}
                      </Link>
                      {kids && !collapsed && (
                        <button
                          type="button"
                          aria-label={`${expanded ? "Thu gọn" : "Mở rộng"} ${it.label}`}
                          aria-expanded={expanded}
                          onClick={() => setOpen((o) => ({ ...o, [it.href]: !o[it.href] }))}
                          className="ml-1 flex h-control-md w-control-md shrink-0 items-center justify-center rounded-md text-text-muted hover:bg-surface-hover"
                        >
                          <ChevronDown size={16} className={["transition-transform duration-base", expanded ? "" : "-rotate-90"].join(" ")} />
                        </button>
                      )}
                    </div>
                    {expanded && (
                      <div className="ml-6 flex flex-col gap-1 border-l border-border pl-2">
                        {kids!.map((c) => {
                          const cActive = isActive(c.href);
                          return (
                            <Link
                              key={c.href}
                              href={c.href}
                              aria-current={cActive ? "page" : undefined}
                              className={[rowBase, rowTone(cActive)].join(" ")}
                            >
                              <span className="min-w-0 flex-1 truncate">{c.label}</span>
                              {c.count !== undefined && <span className="text-caption text-text-muted tabular-nums">{c.count}</span>}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="hidden shrink-0 border-t border-border p-3 md:block">
          <button
            aria-label={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
            onClick={toggle}
            className="flex h-control-md w-full items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover"
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
        </div>
      </aside>

      {/* Header: chỉ ô tìm tổng */}
      <div className={["transition-all duration-base", collapsed ? "md:pl-sidebar-collapsed" : "md:pl-sidebar"].join(" ")}>
      <header className={`sticky top-0 z-header flex gap-4 border-b border-border bg-surface ${demoHeader ? "items-start py-3" : "h-header items-center"}`}>
        <button
          aria-label="Mở menu"
          className="flex h-control-md w-control-md items-center justify-center rounded-md hover:bg-surface-hover md:hidden"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        {/* Cùng khung với nội dung (max-w-content + padding) để ô tìm thẳng hàng với tiêu đề trang */}
        <div className="mx-auto flex w-full max-w-content min-w-0 items-center gap-4 px-4 md:px-6">
          {headerCenter && <div className="flex min-w-0 flex-1 items-center">{headerCenter}</div>}
          {headerRight && <div className="ml-auto flex shrink-0 items-center gap-2">{headerRight}</div>}
        </div>
      </header>

      {/* Content */}
      <main>
        <div className="mx-auto flex max-w-content flex-col gap-6 p-4 md:p-6">{children}</div>
      </main>
      </div>
    </div>
  );
}
