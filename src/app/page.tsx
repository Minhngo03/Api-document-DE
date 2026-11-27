import { PageHeader } from "@/components/layout/PageHeader";
import { CategorySection } from "@/components/home/CategorySection";
import { QuickLinks } from "@/components/home/QuickLinks";
import { StatCards, STAT_ICON } from "@/components/home/StatCards";
import { LegacyRedirect } from "@/components/home/LegacyRedirect";
import { getApps, getCatalog, getStats } from "@/lib/data";
import type { Version } from "@/lib/schema";

const n = (x: number) => x.toLocaleString("vi-VN");

/**
 * Trang chủ: tiêu đề → 4 thẻ số liệu → 3 lối vào chính → các bộ API gộp theo lĩnh vực.
 * App có cả Base 3.0 và 1.0 chỉ hiện một thẻ (xem AppTile).
 */
export default function HomePage() {
  const stats = getStats();
  const catalog = getCatalog();
  const appCount = catalog.reduce((s, g) => s + g.apps.length, 0);
  const appsOf = (v: Version) => getApps().filter((a) => a.version === v).length;

  return (
    <>
      <LegacyRedirect />

      <PageHeader title="Tổng quan" />

      <StatCards
        items={[
          { label: "Tổng số API", value: n(stats.total), hint: `${n(stats.endpoints)} endpoint khác nhau`, icon: STAT_ICON.total },
          { label: "Số bộ API", value: n(appCount), hint: `${catalog.length} lĩnh vực`, icon: STAT_ICON.apps },
          { label: "API Base 3.0", value: n(stats.v3), hint: `${appsOf("3.0")} bộ API`, icon: STAT_ICON.v3 },
          { label: "API Base 1.0", value: n(stats.v1), hint: `${appsOf("1.0")} bộ API`, icon: STAT_ICON.v1 },
        ]}
      />

      <section aria-labelledby="quick-start" className="flex flex-col gap-3">
        <h2 id="quick-start" className="text-h2">Bắt đầu nhanh</h2>
        <QuickLinks />
      </section>

      <section aria-labelledby="catalog" className="flex flex-col gap-6">
        <h2 id="catalog" className="text-h2">Các bộ API theo lĩnh vực</h2>
        {catalog.map((g) => <CategorySection key={g.key} group={g} />)}
      </section>
    </>
  );
}
