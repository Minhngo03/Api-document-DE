import Link from "next/link";
import type { CatalogApp } from "@/lib/data";
import { appHref } from "@/lib/format";
import { descOf } from "@/lib/descriptions";
import { cn } from "@/components/ui";

/**
 * Thẻ app gọn cho trang chủ. App có ở nhiều phiên bản (vd Asset) chỉ hiện 1 thẻ, kèm nút từng phiên bản.
 * Bấm vào thẻ → mở bản mới nhất (3.0 nếu có); bấm nút phiên bản → mở đúng bản đó.
 */
export function AppTile({ app }: { app: CatalogApp }) {
  const main = app.versions[0];
  return (
    <div className="group relative flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary hover:shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-body font-semibold text-text">
          {/* Link phủ cả thẻ (after:inset-0); các nút phiên bản nằm trên lớp này nên vẫn bấm riêng được. */}
          <Link href={appHref(main.version, main.slug)} className="after:absolute after:inset-0 after:rounded-lg group-hover:text-primary">
            {app.name}
          </Link>
        </h4>
        <span className="shrink-0 text-caption text-text-muted tabular-nums">{app.total} API</span>
      </div>
      <p className="line-clamp-2 text-caption text-text-secondary">{descOf(main.name, main.description)}</p>
      <div className="relative mt-auto flex flex-wrap gap-2 pt-1">
        {app.versions.map((v) => (
          <Link
            key={v.version}
            href={appHref(v.version, v.slug)}
            aria-label={`${app.name} Base ${v.version}, ${v.count} API`}
            className={cn(
              "rounded-sm px-2 text-caption font-medium tabular-nums hover:underline",
              v.version === "3.0" ? "bg-primary-subtle text-primary" : "bg-surface-hover text-text-secondary",
            )}
          >
            Base {v.version} · {v.count}
          </Link>
        ))}
      </div>
    </div>
  );
}
