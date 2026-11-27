import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { EndpointList, type EndpointGroup } from "@/components/api/EndpointList";
import { getApp, getApps } from "@/lib/data";
import { appHref, segVersion, versionHref, versionLabel } from "@/lib/format";
import { descOf } from "@/lib/descriptions";
import type { ApiDoc } from "@/lib/schema";

/** Bản rút gọn gửi xuống trình duyệt: bỏ HTML dài, giữ tối đa 2 response mẫu và cắt bớt ví dụ quá lớn. */
const MAX_EXAMPLE = 4000;
const lite = ({ html: _html, ...a }: ApiDoc): ApiDoc => ({
  ...a,
  responses: a.responses.slice(0, 2).map((r) => ({ ...r, example: r.example.length > MAX_EXAMPLE ? r.example.slice(0, MAX_EXAMPLE) + "\n… (xem đầy đủ ở trang Chi tiết)" : r.example })),
});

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

  const groups = new Map<string, EndpointGroup>();
  for (const a of data.apis) {
    const g = a.group.join(" / ") || "Chung";
    if (!groups.has(g)) groups.set(g, { name: g, apis: [] });
    groups.get(g)!.apis.push(lite(a));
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

      <EndpointList version={v} app={app} groups={[...groups.values()]} />
    </>
  );
}
