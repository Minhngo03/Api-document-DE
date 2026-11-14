import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { EnvManager } from "@/components/env/EnvManager";

export const metadata: Metadata = { title: "Biến môi trường" };

export default function EnvironmentPage() {
  return (
    <>
      <PageHeader
        title="Biến môi trường"
        description="Quản lý các giá trị dùng để điền sẵn {{placeholder}} trong URL và cURL."
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Biến môi trường" }]}
      />
      <EnvManager />
    </>
  );
}
