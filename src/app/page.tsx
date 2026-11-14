import { PageHeader } from "@/components/layout/PageHeader";
import { AppCard } from "@/components/home/AppCard";
import { LegacyRedirect } from "@/components/home/LegacyRedirect";
import { getApps, getStats } from "@/lib/data";

const n = (x: number) => x.toLocaleString("vi-VN");

export default function HomePage() {
  const apps = getApps();
  const stats = getStats();
  const stat = [
    { label: "Tổng API", value: n(stats.total) },
    { label: "Số app", value: n(stats.apps) },
    { label: "Endpoint duy nhất", value: n(stats.endpoints) },
    { label: "API Base 1.0 · 3.0", value: `${stats.v1} · ${stats.v3}` },
  ];

  return (
    <>
      <LegacyRedirect />

      <section className="flex flex-col gap-6">
        <h2 className="text-h2">Danh mục các bộ API</h2>
        {(["3.0", "1.0"] as const).map((v) => {
          const list = apps.filter((a) => a.version === v);
          return (
            <div key={v} className="flex flex-col gap-3">
              <h3 className="flex items-baseline gap-2 text-h3">
                Base {v} <span className="text-caption font-regular text-text-muted">{list.length} bộ</span>
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => <AppCard key={a.slug} app={a} />)}
              </div>
            </div>
          );
        })}
      </section>

    </>
  );
}
