import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ApiTable, type ApiRow } from "@/components/api/ApiTable";
import { Badge } from "@/components/ui";
import { getApp, getApps } from "@/lib/data";
import { appHref, segVersion, versionHref, versionLabel } from "@/lib/format";
import { descOf } from "@/lib/descriptions";

export const dynamicParams = false;
export const generateStaticParams = () => getApps().map((a) => ({ version: a.version === "3.0" ? "v3" : "v1", app: a.slug }));

type P = { params: Promise<{ version: string; app: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { version, app } = await params;
  const v = segVersion(version);
  const data = v && getApp(v, app);
  return { title: data ? `${data.name} · ${versionLabel(data.version)}` : "Không tìm thấy" };
}

export default async function AppPage({ params }: P) {
  const { version, app } = await params;
  const v = segVersion(version);
  const data = v ? getApp(v, app) : null;
  if (!v || !data) notFound();

  const groups = new Map<string, ApiRow[]>();
  for (const a of data.apis) {
    const g = a.group.join(" / ") || "Chung";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push({ id: a.id, name: a.name, method: a.method, url: a.url, kind: a.kind, type: a.type });
  }
  const count = data.apis.filter((a) => a.type !== "guide").length;

  return (
    <>
      <PageHeader
        title={data.name}
        description={`${descOf(data.name, data.description)} ${count} API · ${groups.size} nhóm.`}
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: versionLabel(v), href: versionHref(v) }, { label: data.name, href: appHref(v, app) }]}
      />

      {data.guide && (
        <details className="rounded-lg border border-border bg-surface">
          <summary className="cursor-pointer px-4 py-3 text-body font-medium">Hướng dẫn chung của bộ {data.name}</summary>
          <pre className="whitespace-pre-wrap border-t border-border p-4 font-mono text-caption text-text-secondary">{data.guide}</pre>
        </details>
      )}

      {[...groups.entries()].map(([g, rows]) => (
        <section key={g} className="flex flex-col gap-3" aria-labelledby={`g-${g}`}>
          <h2 id={`g-${g}`} className="flex items-center gap-2 text-h3">
            {g} <Badge tone="neutral" dot={false}>{rows.length}</Badge>
          </h2>
          <ApiTable version={v} app={app} rows={rows} caption={`API nhóm ${g}`} />
        </section>
      ))}
    </>
  );
}
