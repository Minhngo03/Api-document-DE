import type { Metadata } from "next";
import { Alert, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Getting Started" };

const STEPS = [
  ["01", "Tìm hoặc chọn API", "Gõ vào ô tìm phía trên (nhấn / hoặc Ctrl + K), hoặc mở API Base 3.0 / 1.0 ở thanh bên trái rồi chọn app."],
  ["02", "Mở endpoint", "Xem các tab Tài liệu · Request body · cURL · Responses."],
  ["03", "Thay biến", "Điền biến không nhạy cảm ở nút “Biến môi trường” để cURL có sẵn domain của bạn."],
];

const code = "font-mono text-caption";

export default function GettingStartedPage() {
  return (
    <>
      <PageHeader
        title="Getting Started"
        description="Portal tổng hợp API của hai thế hệ nền tảng Base. Mỗi endpoint đều kèm tài liệu, request mẫu và lệnh cURL."
        breadcrumbs={[{ label: "Tổng quan", href: "/" }, { label: "Getting Started" }]}
      />

      <section aria-label="Các bước" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map(([no, title, text]) => (
          <div key={no} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <span className="font-mono text-caption text-primary">{no}</span>
            <h2 className="text-h3">{title}</h2>
            <p className="text-body text-text-secondary">{text}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-h2">Xác thực &amp; Base URL</h2>
        <Table>
          <THead><Tr><Th>Hệ thống</Th><Th>Xác thực</Th><Th>Base URL mẫu</Th></Tr></THead>
          <TBody>
            <Tr><Td className="font-medium">Base 3.0 (Rework)</Td><Td>Một token theo workspace + app, tạo tại <code className={code}>Settings → API keys</code></Td><Td><code className={code}>POST https://extapis.base.com.vn/&lt;app&gt;/v1/&lt;path&gt;</code></Td></Tr>
            <Tr><Td className="font-medium">Base 1.0</Td><Td>Token của app, gửi trong body dưới tên <code className={code}>access_token_v2</code></Td><Td><code className={code}>https://&lt;app&gt;.basevn.tech/extapi/…</code></Td></Tr>
            <Tr><Td className="font-medium">BPM</Td><Td>Header <code className={code}>X-API-TOKEN</code> + <code className={code}>X-API-PASSWORD</code></Td><Td><code className={code}>https://extapis.base.com.vn/v1/&lt;path&gt;</code></Td></Tr>
          </TBody>
        </Table>
      </section>

      <Alert tone="info" title="Về placeholder {{…}}">
        Các ví dụ giữ nguyên biến dạng <code className={code}>{"{{domain}}"}</code>, <code className={code}>{"{{…_access_token}}"}</code> theo tài liệu gốc — bạn thay bằng giá trị hệ thống của mình trước khi gọi thật (hoặc lưu biến không nhạy cảm ở nút “Biến môi trường”). Dữ liệu ví dụ (email, số điện thoại) đã được ẩn danh.
      </Alert>
    </>
  );
}
