import type { ReactNode } from "react";
import { Boxes, Building2, Handshake, ListChecks, Megaphone, Users, Wallet } from "lucide-react";
import type { CatalogGroup } from "@/lib/data";
import type { CategoryKey } from "@/lib/descriptions";
import { AppTile } from "./AppTile";

const ICON: Record<CategoryKey, ReactNode> = {
  hr: <Users size={20} />,
  sales: <Handshake size={20} />,
  work: <ListChecks size={20} />,
  finance: <Wallet size={20} />,
  office: <Building2 size={20} />,
  comms: <Megaphone size={20} />,
  other: <Boxes size={20} />,
};

/** Một nhóm lĩnh vực trên trang chủ: tiêu đề có icon + lưới thẻ app. */
export function CategorySection({ group }: { group: CatalogGroup }) {
  const total = group.apps.reduce((n, a) => n + a.total, 0);
  return (
    <section aria-labelledby={`cat-${group.key}`} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">{ICON[group.key]}</span>
        <div className="flex min-w-0 flex-col">
          <h3 id={`cat-${group.key}`} className="text-h3">{group.label}</h3>
          <p className="text-caption text-text-muted">{group.desc} · {group.apps.length} bộ · {total} API</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {group.apps.map((a) => <AppTile key={a.name} app={a} />)}
      </div>
    </section>
  );
}
