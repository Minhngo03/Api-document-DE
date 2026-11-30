import { PageHeader } from "@/components/layout/PageHeader";
import { DemoReview } from "@/components/demo/DemoSubmission";

export default function ReviewDemoPage() {
  return (
    <>
      <PageHeader title="Duyệt demo" breadcrumbs={[{ label: "Demo tích hợp", href: "/demo/" }, { label: "Duyệt demo" }]} />
      <DemoReview />
    </>
  );
}
