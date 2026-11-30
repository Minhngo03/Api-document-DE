"use client";
/**
 * Thân trang /demo/:
 * - Chưa lọc: Tổng quan → Bắt đầu nhanh → Demo theo nghiệp vụ.
 * - Đang lọc (phiên bản, từ khoá, nguồn, đích trên header): chỉ hiện các demo đủ điều kiện.
 */
import type { ReactNode } from "react";
import type { Demo } from "@/lib/demos";
import { DemoList } from "./DemoList";
import { useDemoFilter } from "./DemoFilterProvider";

export function DemoHome({ overview, intro, demos }: { overview: ReactNode; intro: ReactNode; demos: Demo[] }) {
  const { filtered, f } = useDemoFilter();
  const active = filtered || !!f.version;

  if (active) {
    return (
      <section className="flex flex-col gap-3" aria-labelledby="results">
        <h2 id="results" className="text-h2">Kết quả lọc</h2>
        <DemoList demos={demos} />
      </section>
    );
  }
  return (
    <>
      <section className="flex flex-col gap-3" aria-labelledby="overview">
        <h2 id="overview" className="text-h2">Tổng quan</h2>
        {overview}
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="getting-started">
        <h2 id="getting-started" className="text-h2">Bắt đầu nhanh</h2>
        {intro}
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="by-domain">
        <h2 id="by-domain" className="text-h2">Demo theo nghiệp vụ</h2>
        <DemoList demos={demos} />
      </section>
    </>
  );
}
