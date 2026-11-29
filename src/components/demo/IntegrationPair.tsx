import { ArrowLeftRight } from "lucide-react";
import type { Demo, DemoApp } from "@/lib/demos";

const label = (a: DemoApp) => (a.base ? `${a.name} · Base ${a.base}` : a.name);

/** "Phần mềm nguồn ⇄ app đích" của một demo. App Base kèm phiên bản. */
export function IntegrationPair({ demo }: { demo: Demo }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="rounded-sm bg-primary-subtle px-2 py-1 text-caption font-medium text-primary">{label(demo.source)}</span>
      {demo.targets.length > 0 && (
        <>
          <ArrowLeftRight size={16} aria-hidden="true" className="text-text-muted" />
          <span className="sr-only">tích hợp với</span>
        </>
      )}
      {demo.targets.map((t) => (
        <span key={t.name} className="rounded-sm bg-info-subtle px-2 py-1 text-caption font-medium text-info">{label(t)}</span>
      ))}
    </span>
  );
}
