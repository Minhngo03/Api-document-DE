import type { Metadata } from "next";
import { FileText, PlayCircle } from "lucide-react";
import { Card, EmptyState } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Demo tích hợp" };

export default function DemoPage() {
  return (
    <>
      <PageHeader
        title="Demo & Giải pháp tích hợp"
        description="Video hướng dẫn và tài liệu giải pháp cho việc tích hợp API Base vào hệ thống của bạn."
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Demo tích hợp" }]}
      />
      <Card title="Video hướng dẫn">
        <EmptyState icon={<PlayCircle size={40} />} title="Chưa có video" description="Các video hướng dẫn tích hợp sẽ được thêm vào đây." />
      </Card>
      <Card title="File giải pháp">
        <EmptyState icon={<FileText size={40} />} title="Chưa có file giải pháp" description="Tài liệu giải pháp tích hợp sẽ được thêm vào đây." />
      </Card>
    </>
  );
}
