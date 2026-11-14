/**
 * Từ .frontend/stacks/nextjs-tailwind/PageHeader.tsx. Mỗi trang dùng đúng 1 PageHeader.
 * Khác template: breadcrumb dùng next/link (điều hướng phía client, không tải lại trang).
 */
import type { ReactNode } from "react";
import Link from "next/link";

type Crumb = { label: string; href?: string };

type Props = {
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
  tabs?: ReactNode;
};

export function PageHeader({ title, description, breadcrumbs, actions, tabs }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-caption text-text-muted">
          {breadcrumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-2">
              {c.href ? <Link href={c.href} className="hover:text-text">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              {i < breadcrumbs.length - 1 && <span aria-hidden>/</span>}
            </span>
          ))}
        </nav>
      )}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-h1">{title}</h1>
          {description && <p className="text-lead text-text-secondary">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {tabs}
    </div>
  );
}
