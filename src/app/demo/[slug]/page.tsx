import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { DemoLink } from "@/components/demo/DemoLink";
import { IntegrationPair } from "@/components/demo/IntegrationPair";
import { NumberedTiles } from "@/components/demo/NumberedTiles";
import { SlideGuide } from "@/components/demo/SlideGuide";
import { demoHref, getDemo } from "@/lib/demos";
import { readEntry } from "@/lib/demo-store";

export const dynamic = "force-dynamic";

async function findDemo(slug: string) {
  const legacy = getDemo(slug);
  if (legacy) return legacy;
  const entry = await readEntry(slug);
  return entry?.published ? entry.demo : null;
}

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await findDemo((await params).slug);
  return { title: d ? `${d.title} · Demo` : "Không tìm thấy" };
}

/** Trang một demo: 1. Giải pháp (luồng + lợi ích) → 2. Slide hướng dẫn thao tác. */
export default async function DemoDetailPage({ params }: P) {
  const d = await findDemo((await params).slug);
  if (!d) notFound();

  return (
    <>
      <PageHeader
        title={`${d.title} ${d.accent}`}
        description={d.summary}
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Demo tích hợp", href: "/demo/" }, { label: d.title, href: demoHref(d.slug) }]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <IntegrationPair demo={d} />
        <div className="flex flex-wrap items-center gap-2">
          {d.tags.map((t) => <Badge key={t} tone="neutral" dot={false}>{t}</Badge>)}
        </div>
      </div>

      <section className="flex flex-col gap-6" aria-labelledby="solution">
        <div className="flex flex-col gap-1">
          <span className="text-caption font-semibold uppercase text-primary">01 · Giải pháp</span>
          <h2 id="solution" className="text-h2">Luồng xử lý</h2>
        </div>
        <NumberedTiles items={d.steps} />

        <div className="flex flex-col gap-1">
          <h3 className="text-h3">{d.benefitsTitle}</h3>
          <p className="text-body text-text-secondary">{d.benefitsSummary}</p>
        </div>
        <NumberedTiles items={d.benefits} />
      </section>

      {d.slides.length > 0 && <section className="flex flex-col gap-4" aria-labelledby="guide">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-caption font-semibold uppercase text-primary">02 · Slide hướng dẫn</span>
            <h2 id="guide" className="text-h2">Thao tác thực tế</h2>
          </div>
        </div>
        <SlideGuide slides={d.slides} hint={d.slideHint} />
      </section>}

      {d.link && (
        <section className="flex flex-col gap-3 border-t border-border pt-6" aria-labelledby="demo-link">
          <div className="flex flex-col gap-1">
            <h2 id="demo-link" className="text-h3">Link demo</h2>
            <p className="text-body text-text-secondary">Bản trình chiếu toàn màn hình của demo này, dùng để gửi khách hàng hoặc trình bày.</p>
          </div>
          <DemoLink href={d.link} className="w-full lg:w-1/2" />
        </section>
      )}
    </>
  );
}
