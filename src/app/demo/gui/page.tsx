import { PageHeader } from "@/components/layout/PageHeader";
import { DemoSubmission } from "@/components/demo/DemoSubmission";

export default function SubmitDemoPage() {
  return (
    <>
      <PageHeader title="Đăng demo" breadcrumbs={[{ label: "Demo tích hợp", href: "/demo/" }, { label: "Đăng demo" }]} />
      <DemoSubmission useClaude={process.env.DEMO_LOCAL_CLAUDE === "1"} />
    </>
  );
}
