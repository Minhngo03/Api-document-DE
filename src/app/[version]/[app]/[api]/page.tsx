import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ApiDetail } from "@/components/api/ApiDetail";
import { getApp, getApps } from "@/lib/data";
import { segVersion, versionSeg } from "@/lib/format";

export const dynamicParams = false;
export function generateStaticParams() {
  return getApps().flatMap((a) =>
    getApp(a.version, a.slug)!.apis.map((api) => ({ version: versionSeg(a.version), app: a.slug, api: api.id })),
  );
}

type P = { params: Promise<{ version: string; app: string; api: string }> };

function load({ version, app, api }: { version: string; app: string; api: string }) {
  const v = segVersion(version);
  const data = v ? getApp(v, app) : null;
  const i = data ? data.apis.findIndex((a) => a.id === api) : -1;
  return v && data && i >= 0 ? { v, data, i } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const hit = load(await params);
  return { title: hit ? `${hit.data.apis[hit.i].name} · ${hit.data.name}` : "Không tìm thấy" };
}

export default async function ApiPage({ params }: P) {
  const hit = load(await params);
  if (!hit) notFound();
  const { v, data, i } = hit;
  const pick = (k: number) => (data.apis[k] ? { id: data.apis[k].id, name: data.apis[k].name } : null);
  return (
    <ApiDetail
      key={data.apis[i].id}
      appName={data.name}
      appSlug={data.slug}
      version={v}
      guide={data.guide}
      api={data.apis[i]}
      prev={pick(i - 1)}
      next={pick(i + 1)}
    />
  );
}
