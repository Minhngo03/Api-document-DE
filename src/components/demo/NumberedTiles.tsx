import type { DemoTile } from "@/lib/demos";
import { Rich } from "./Rich";

/** Lưới thẻ đánh số 01, 02… (bước giải pháp, lợi ích). */
export function NumberedTiles({ items }: { items: DemoTile[] }) {
  return (
    <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {items.map((t, i) => (
        <li key={t.title} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-6">
          <span aria-hidden="true" className="text-h2 tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="text-body font-semibold text-text">{t.title}</h3>
          <p className="text-body text-text-secondary"><Rich text={t.text} /></p>
        </li>
      ))}
    </ol>
  );
}
