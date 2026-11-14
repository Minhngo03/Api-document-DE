"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, DataTable } from "@/components/ui";
import { apiHref, KIND_LABEL, KIND_TONE, shortUrl } from "@/lib/format";
import type { ApiType, Kind, Version } from "@/lib/schema";

export type ApiRow = { id: string; name: string; method: string; url: string; kind: Kind; type: ApiType };

/** Bảng API của một nhóm: bấm cả hàng hoặc tên để mở chi tiết. */
export function ApiTable({ version, app, rows, caption }: { version: Version; app: string; rows: ApiRow[]; caption: string }) {
  const router = useRouter();
  return (
    <DataTable
      caption={caption}
      rowKey={(r) => r.id}
      rows={rows}
      onRowClick={(r) => router.push(apiHref(version, app, r.id))}
      columns={[
        {
          key: "kind",
          header: "Loại",
          cell: (r) => (r.type === "guide" ? <Badge tone="neutral" dot={false}>Guide</Badge> : <Badge tone={KIND_TONE[r.kind]} dot={false}>{KIND_LABEL[r.kind]}</Badge>),
        },
        {
          key: "name",
          header: "Tên API",
          cell: (r) => <Link href={apiHref(version, app, r.id)} className="font-medium text-text hover:text-primary">{r.name}</Link>,
        },
        { key: "method", header: "Method", cell: (r) => <span className="font-mono text-caption text-text-secondary">{r.method || "—"}</span> },
        { key: "url", header: "Endpoint", cell: (r) => <code className="break-all font-mono text-caption text-text-muted">{r.url ? shortUrl(r.url) : "—"}</code> },
      ]}
    />
  );
}
