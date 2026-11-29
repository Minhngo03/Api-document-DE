import Link from "next/link";
import { ArrowRight, BookOpen, CirclePlay, SlidersHorizontal } from "lucide-react";

/** Ba lối vào chính ở đầu trang chủ. */
const LINKS = [
  { href: "/getting-started/", title: "Getting Started", desc: "Tổng quan hai thế hệ API Base và cách đọc tài liệu, request mẫu, cURL.", icon: <BookOpen size={20} /> },
  { href: "/environment/", title: "Biến môi trường", desc: "Khai báo giá trị một lần để URL và cURL ở mọi trang tự điền sẵn.", icon: <SlidersHorizontal size={20} /> },
  { href: "/demo/", title: "Demo tích hợp", desc: "Video hướng dẫn và tài liệu giải pháp tích hợp API Base.", icon: <CirclePlay size={20} /> },
];

export function QuickLinks() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary hover:shadow-sm"
        >
          <span aria-hidden="true" className="flex size-control-lg shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">{l.icon}</span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-1 text-body font-semibold text-text group-hover:text-primary">
              {l.title}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-base group-hover:translate-x-1" />
            </span>
            <span className="text-caption text-text-secondary">{l.desc}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
