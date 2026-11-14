import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AppCard } from "@/components/home/AppCard";
import { getApps } from "@/lib/data";
import { segVersion, versionLabel } from "@/lib/format";

export const dynamicParams = false;
export const generateStaticParams = () => [{ version: "v1" }, { version: "v3" }];

type P = { params: Promise<{ version: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const v = segVersion((await params).version);
  return { title: v ? versionLabel(v) : "Không tìm thấy" };
}

export default async function VersionPage({ params }: P) {
  const v = segVersion((await params).version);
  if (!v) notFound();
  const list = getApps().filter((a) => a.version === v);
  const total = list.reduce((s, a) => s + a.count, 0);
  return (
    <>
      <PageHeader
        title={versionLabel(v)}
        description={`${list.length} bộ API · ${total} API. Chọn một bộ để xem tài liệu.`}
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: versionLabel(v) }]}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => <AppCard key={a.slug} app={a} />)}
      </div>
    </>
  );
}
