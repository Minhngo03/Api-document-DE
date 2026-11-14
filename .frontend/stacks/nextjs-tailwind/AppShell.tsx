"use client";
/**
 * .frontend/templates/AppShell.tsx — copy vào src/components/layout/AppShell.tsx
 * Shell chuẩn: Header + Sidebar + Content. Chỉ dùng class token (xem rules.md).
 * Phụ thuộc: lucide-react. Thay `nav` bằng menu của app. Mục đang chọn tự nhận theo URL (có thể ép bằng `active`).
 */
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";

// icon truyền dạng phần tử (<Users size={20} />), KHÔNG truyền component — Server Component không gửi được hàm sang Client Component.
export type NavItem = { label: string; href: string; icon: ReactNode; active?: boolean };
export type NavGroup = { title?: string; items: NavItem[] };

type Props = {
  appName: string;
  nav: NavGroup[];
  headerRight?: ReactNode; // tìm kiếm, thông báo, avatar menu
  children: ReactNode;
};

const STORAGE_KEY = "sidebar-collapsed";

export function AppShell({ appName, nav, headerRight, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(STORAGE_KEY) === "1"); } catch {}
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      try { localStorage.setItem(STORAGE_KEY, c ? "0" : "1"); } catch {}
      return !c;
    });
  };

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-header flex h-header items-center gap-4 border-b border-border bg-surface px-4">
        <button
          aria-label="Mở menu"
          className="flex h-control-md w-control-md items-center justify-center rounded-md hover:bg-surface-hover md:hidden"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        <span className="text-h3">{appName}</span>
        <div className="ml-auto flex items-center gap-2">{headerRight}</div>
      </header>

      {/* Overlay mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-sidebar bg-overlay md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={[
          "fixed bottom-0 left-0 top-header z-sidebar flex flex-col gap-4 overflow-y-auto border-r border-border bg-surface p-3",
          "transition-all duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        ].join(" ")}
      >
        <nav className="flex flex-1 flex-col gap-4">
          {nav.map((group, i) => (
            <div key={i} className="flex flex-col gap-1">
              {group.title && !collapsed && (
                <span className="px-3 text-caption text-text-muted">{group.title}</span>
              )}
              {group.items.map(({ label, href, icon, active: activeProp }) => {
                const active = activeProp ?? (href === "/" ? pathname === "/" : pathname.startsWith(href));
                return (
                <a
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex h-control-md items-center gap-3 rounded-md px-3 text-body",
                    active ? "bg-primary-subtle font-medium text-primary" : "text-text-secondary hover:bg-surface-hover",
                    collapsed ? "justify-center px-0" : "",
                  ].join(" ")}
                >
                  {icon}
                  {!collapsed && <span>{label}</span>}
                </a>
                );
              })}
            </div>
          ))}
        </nav>
        <button
          aria-label={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
          onClick={toggle}
          className="hidden h-control-md items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover md:flex"
        >
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </aside>

      {/* Content */}
      <main className={["pt-header transition-all duration-200", collapsed ? "md:pl-sidebar-collapsed" : "md:pl-sidebar"].join(" ")}>
        <div className="mx-auto flex max-w-content flex-col gap-6 p-4 md:p-6">{children}</div>
      </main>
    </div>
  );
}
