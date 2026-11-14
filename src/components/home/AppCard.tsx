import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { AppMeta } from "@/lib/schema";
import { appHref, versionLabel } from "@/lib/format";
import { descOf } from "@/lib/descriptions";

/** Thẻ giới thiệu một bộ API; bấm để mở danh sách API của bộ. */
export function AppCard({ app, showVersion = false }: { app: AppMeta; showVersion?: boolean }) {
  return (
    <Link
      href={appHref(app.version, app.slug)}
      className="group flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 hover:border-border-strong hover:shadow-sm"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-h3">{app.name}</h3>
        <span className="shrink-0 text-caption text-text-muted tabular-nums">{app.count} API</span>
      </div>
      <p className="text-body text-text-secondary">{descOf(app.name, app.description)}</p>
      <div className="mt-auto flex items-center justify-between pt-2 text-caption text-text-muted">
        <span>{showVersion ? `${versionLabel(app.version)} · ` : ""}{app.groups} nhóm</span>
        <span className="flex items-center gap-1 text-primary">Xem API <ChevronRight size={16} aria-hidden="true" /></span>
      </div>
    </Link>
  );
}
