import { PageHeader } from "@/components/layout/PageHeader";
import { DemoSubmission } from "@/components/demo/DemoSubmission";

export default function SubmitDemoPage() {
  return (
    <>
      <PageHeader title="Đăng demo" breadcrumbs={[{ label: "Demo tích hợp", href: "/demo/" }, { label: "Đăng demo" }]} />
      {process.env.VERCEL === "1"
        ? <p className="text-body text-text-secondary">Bản online chưa kết nối kho lưu demo mới.</p>
        : <DemoSubmission useClaude={process.env.DEMO_LOCAL_CLAUDE === "1"} />}
    </>
  );
}
