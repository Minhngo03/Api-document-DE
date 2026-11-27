import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { EnvManager } from "@/components/env/EnvManager";

export const metadata: Metadata = { title: "Biến môi trường" };

export default function EnvironmentPage() {
  return (
    <>
      <PageHeader
        title="Biến môi trường"
        description="Chọn hệ thống gửi thử, quản lý token của bạn và các giá trị điền sẵn {{placeholder}} trong URL, cURL."
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Biến môi trường" }]}
      />
      <EnvManager />
    </>
  );
}
