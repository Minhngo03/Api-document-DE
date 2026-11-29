import Link from "next/link";
import { ArrowRight, Boxes, Cable, Globe, Workflow } from "lucide-react";
import type { ReactNode } from "react";

/** Phần Getting Started của trang Demo: tích hợp là gì, gồm những gì, cách xem một demo. */
const PARTS: { icon: ReactNode; title: string; text: string }[] = [
  { icon: <Boxes size={20} />, title: "Phần mềm nguồn", text: "Nơi dữ liệu hoặc sự kiện bắt đầu, thường là một app Base (BPM, HRM, CRM…) ở bản 3.0 hoặc 1.0." },
  { icon: <Globe size={20} />, title: "Hệ thống đích", text: "Nơi nhận dữ liệu: một app Base khác hoặc hệ thống ngoài như Google Drive, Google Sheets, phần mềm bán hàng, kế toán." },
  { icon: <Cable size={20} />, title: "Kênh kết nối", text: "API của Base để đọc/ghi dữ liệu, webhook để nhận sự kiện tức thì, kèm AI khi cần đọc và trích xuất chứng từ." },
  { icon: <Workflow size={20} />, title: "Luồng & kết quả", text: "Chuỗi bước tự động chạy trên quy trình hằng ngày, giảm thao tác tay và giữ dữ liệu khớp giữa các hệ thống." },
];

const READ = [
  ["01", "Giải pháp", "Luồng xử lý và lợi ích của tích hợp."],
  ["02", "Slide hướng dẫn", "Video thao tác thực tế từng bước, kèm điểm cần chú ý."],
  ["03", "Link demo", "Bản trình chiếu để gửi khách hàng hoặc trình bày."],
];

const LINKS = [
  { href: "/getting-started/", label: "Cách đọc tài liệu API Base" },
  { href: "/v3/", label: "Danh mục API Base 3.0" },
  { href: "/v1/", label: "Danh mục API Base 1.0" },
];

export function IntegrationIntro() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-body text-text-secondary">
        Tích hợp là việc nối Base với một app Base khác hoặc với hệ thống bên ngoài để dữ liệu tự chảy giữa hai bên,
        thay vì nhập tay hay tải lên tải xuống. Mỗi tích hợp gồm bốn phần:
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {PARTS.map((p) => (
          <li key={p.title} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <span aria-hidden="true" className="flex size-control-lg items-center justify-center rounded-md bg-primary-subtle text-primary">{p.icon}</span>
            <h3 className="text-body font-semibold text-text">{p.title}</h3>
            <p className="text-body text-text-secondary">{p.text}</p>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 lg:col-span-2">
          <h3 className="text-body font-semibold text-text">Mỗi demo gồm</h3>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {READ.map(([no, title, text]) => (
              <li key={no} className="flex flex-col gap-1">
                <span className="font-mono text-caption text-primary">{no}</span>
                <span className="text-body font-medium text-text">{title}</span>
                <span className="text-caption text-text-secondary">{text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
          <h3 className="text-body font-semibold text-text">Tài liệu liên quan</h3>
          <ul className="flex flex-col gap-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex items-center gap-1 text-body text-primary hover:underline">
                  {l.label} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
