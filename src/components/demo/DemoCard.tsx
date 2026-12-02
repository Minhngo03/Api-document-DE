import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui";
import { demoHref, type Demo } from "@/lib/demos";
import { IntegrationPair } from "./IntegrationPair";

/** Thẻ một demo trong danh sách /demo/. Cả thẻ bấm được. */
export function DemoCard({ demo }: { demo: Demo }) {
  return (
    <article className="relative flex flex-col gap-3 rounded-lg border border-border bg-surface p-6 hover:border-primary hover:shadow-sm lg:row-span-4 lg:grid lg:grid-rows-subgrid">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-control-lg shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">
          <PlayCircle size={20} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-h3">
            <Link href={demoHref(demo.slug)} className="after:absolute after:inset-0 hover:text-primary">
              {demo.title} {demo.accent}
            </Link>
          </h3>
          <p className="text-body text-text-secondary">{demo.summary}</p>
        </div>
      </div>
      <div>
        <IntegrationPair demo={demo} />
      </div>
      <div className="flex flex-wrap content-start items-center gap-2">
        {demo.tags.map((t) => <Badge key={t} tone="neutral" dot={false}>{t}</Badge>)}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-caption text-text-muted">
        <span className="min-w-0 truncate">
          {demo.steps.length} bước giải pháp{demo.slides.length > 0 && ` · ${demo.slides.length} slide hướng dẫn`}
          {demo.link && <> · <span className="font-mono">{demo.link.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></>}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-primary">Xem demo <ArrowRight size={16} aria-hidden="true" /></span>
      </div>
    </article>
  );
}
