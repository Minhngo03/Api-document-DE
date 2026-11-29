import type { Metadata } from "next";
import { Globe, PlayCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCards, STAT_ICON } from "@/components/home/StatCards";
import { DemoHome } from "@/components/demo/DemoHome";
import { IntegrationIntro } from "@/components/demo/IntegrationIntro";
import { demoStats } from "@/lib/demos";

export const metadata: Metadata = { title: "Demo tích hợp" };

/**
 * Trang Demo: tiêu đề → Tổng quan (số liệu) → Bắt đầu nhanh (tích hợp là gì) → Demo theo nghiệp vụ.
 * Đang lọc trên header thì chỉ hiện kết quả lọc (xem DemoHome).
 */
export default function DemoPage() {
  const stats = demoStats();
  return (
    <>
      <PageHeader
        title="Demo & Giải pháp tích hợp"
        description="Mỗi demo gồm phần giải pháp (luồng xử lý, lợi ích) và slide hướng dẫn thao tác thực tế trên Base."
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Demo tích hợp" }]}
      />
      <DemoHome
        overview={
          <StatCards
            items={[
              { label: "Tổng số demo", value: String(stats.total), hint: "Demo giải pháp tích hợp", icon: <PlayCircle size={20} /> },
              { label: "Demo Base 3.0", value: String(stats.v3), hint: "Dùng app Base 3.0", icon: STAT_ICON.v3 },
              { label: "Demo Base 1.0", value: String(stats.v1), hint: "Dùng app Base 1.0", icon: STAT_ICON.v1 },
              {
                label: "Hệ thống ngoài",
                value: String(stats.externals.length),
                hint: stats.externals.length ? `${stats.externals.join(", ")} · ${stats.withExternal} demo` : "Chưa có",
                icon: <Globe size={20} />,
              },
            ]}
          />
        }
        intro={<IntegrationIntro />}
      />
    </>
  );
}
