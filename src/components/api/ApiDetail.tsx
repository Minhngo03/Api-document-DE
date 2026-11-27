"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Alert, Table, TBody, Td, Th, THead, Tr, TabPanel, Tabs, type TabItem } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { CodeBlock, CopyButton } from "./CodeBlock";
import { ParamTable } from "./ParamTable";
import { TryIt } from "./TryIt";
import { useEnv } from "@/components/env/EnvProvider";
import { buildBody, buildCurl } from "@/lib/curl";
import { apiHref, appHref, versionHref, versionLabel } from "@/lib/format";
import type { ApiDoc, Version } from "@/lib/schema";

type Nav = { id: string; name: string } | null;
type Props = { appName: string; appSlug: string; version: Version; guide: string; api: ApiDoc; prev: Nav; next: Nav };

const BODY_LABEL = { json: "application/json", urlencoded: "application/x-www-form-urlencoded", formdata: "multipart/form-data", raw: "raw", none: "" } as const;

export function ApiDetail({ appName, appSlug, version, guide, api, prev, next }: Props) {
  const { resolve } = useEnv();
  const [tab, setTab] = useState("overview");

  const curl = useMemo(() => buildCurl(api, appSlug), [api, appSlug]);
  const body = useMemo(() => buildBody(api), [api]);
  const isApi = api.type === "api";
  const url = resolve(api.url);
  const visibleHeaders = api.headers.filter((h) => !h.disabled);

  const tabs: TabItem[] = [{ id: "overview", label: "Tài liệu" }];
  if (isApi && (api.body.length > 0 || api.raw)) tabs.push({ id: "body", label: "Request body" });
  if (curl) tabs.push({ id: "curl", label: "cURL" });
  if (isApi && api.url) tabs.push({ id: "try", label: "Thử API" });
  if (api.responses.length) tabs.push({ id: "responses", label: "Responses", count: api.responses.length });

  const methodLabel = api.method || (api.type === "webhook" ? "WEBHOOK" : "API");

  return (
    <>
      <PageHeader
        title={api.name}
        description={api.group.length ? api.group.join(" / ") : undefined}
        breadcrumbs={[
          { label: "Tổng quan", href: "/" },
          { label: versionLabel(version), href: versionHref(version) },
          { label: appName, href: appHref(version, appSlug) },
          { label: api.name },
        ]}
        tabs={tabs.length > 1 ? <Tabs label="Nội dung API" tabs={tabs} value={tab} onChange={setTab} /> : undefined}
      />

      {api.type !== "guide" && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <span className="shrink-0 rounded-sm bg-success-subtle px-2 font-mono text-caption font-medium text-success">{methodLabel}</span>
          <code className="min-w-0 flex-1 break-all font-mono text-caption text-text">{url || "Endpoint được lấy trong cấu hình Asset của bạn"}</code>
          {url && <CopyButton text={url} />}
        </div>
      )}

      {api.deprecated && <Alert tone="warning" title="Deprecated — theo tài liệu gốc." />}
      {isApi && api.kind !== "read" && (
        <Alert tone="info">Endpoint này có thể thay đổi dữ liệu thật. Tab “Thử API” sẽ hỏi xác nhận trước khi gửi.</Alert>
      )}
      {api.notes.map((n, i) => <Alert key={i} tone={n.tone} title={n.title}>{n.text}</Alert>)}

      <TabPanel id="overview" value={tab} className="flex flex-col gap-6">
        {api.summary && <p className="whitespace-pre-wrap text-body text-text-secondary">{api.summary}</p>}

        {isApi && guide && (
          <details className="rounded-lg border border-border bg-info-subtle">
            <summary className="cursor-pointer px-4 py-3 text-body font-medium">Hướng dẫn chung của bộ {appName}</summary>
            <pre className="whitespace-pre-wrap border-t border-border p-4 font-mono text-caption text-text-secondary">{guide}</pre>
          </details>
        )}

        {/* HTML của tài liệu Rework đã được làm sạch khi build (tools/normalize.mjs). */}
        {api.html && <div className="api-prose" dangerouslySetInnerHTML={{ __html: api.html }} />}

        {visibleHeaders.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Headers</h2>
            <Table aria-label="Headers">
              <THead><Tr><Th>Tên header</Th><Th>Giá trị</Th></Tr></THead>
              <TBody>
                {visibleHeaders.map((h) => (
                  <Tr key={h.key}><Td><code className="font-mono text-caption">{h.key}</code></Td><Td><code className="break-all font-mono text-caption">{resolve(h.value)}</code></Td></Tr>
                ))}
              </TBody>
            </Table>
          </section>
        )}

        {api.query.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Query parameters</h2>
            <ParamTable params={api.query} caption="Query parameters" />
          </section>
        )}

        {api.params.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">{isApi ? "Parameters (header/query)" : "Tham số theo tài liệu"}</h2>
            <ParamTable params={api.params} caption="Tham số" />
          </section>
        )}

        {api.body.length > 0 ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Request body{BODY_LABEL[api.bodyMode] ? ` — ${BODY_LABEL[api.bodyMode]}` : ""}</h2>
            <ParamTable params={api.body} caption="Request body" />
          </section>
        ) : api.raw ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Raw request body</h2>
            <CodeBlock label={BODY_LABEL[api.bodyMode] || "raw"} text={api.raw} />
          </section>
        ) : (
          isApi && <p className="text-body text-text-secondary">Không có request body trong tài liệu.</p>
        )}

        {api.steps.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Thiết lập webhook</h2>
            <ol className="flex list-decimal flex-col gap-2 pl-6 text-body text-text-secondary">
              {api.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </section>
        )}

        {api.auth && (
          <section className="flex flex-col gap-3">
            <h2 className="text-h3">Authentication</h2>
            <CodeBlock label="auth" text={api.auth} />
          </section>
        )}

        {api.docUrl && (
          <p className="text-body text-text-secondary">
            Tài liệu gốc:{" "}
            <a href={api.docUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              {api.docUrl} <ExternalLink size={16} aria-hidden="true" />
            </a>
          </p>
        )}
      </TabPanel>

      <TabPanel id="body" value={tab} className="flex flex-col gap-3">
        <p className="text-body text-text-secondary">Request body từ tài liệu gốc. Query parameters được mô tả riêng ở tab Tài liệu.</p>
        <CodeBlock label={BODY_LABEL[api.bodyMode] || "body"} text={resolve(body)} />
      </TabPanel>

      <TabPanel id="curl" value={tab} className="flex flex-col gap-3">
        <p className="text-body text-text-secondary">
          Thay <code className="font-mono text-caption">{"{{domain}}"}</code>, <code className="font-mono text-caption">{`{{${appSlug}_access_token}}`}</code> và các placeholder khác trước khi chạy
          (hoặc lưu biến không nhạy cảm ở nút “Biến môi trường”).
        </p>
        {curl && <CodeBlock label="cURL" text={resolve(curl)} />}
      </TabPanel>

      <TabPanel id="try" value={tab}>
        {tab === "try" && <TryIt api={api} />}
      </TabPanel>

      <TabPanel id="responses" value={tab} className="flex flex-col gap-6">
        {api.responses.map((r, i) => (
          <CodeBlock key={i} label={[r.status && `HTTP ${r.status}`, r.name || r.description?.slice(0, 90)].filter(Boolean).join(" · ") || "Response"} text={r.example} />
        ))}
      </TabPanel>

      {(prev || next) && (
        <nav aria-label="API liền kề" className="flex items-center justify-between gap-4 border-t border-border pt-4">
          {prev ? (
            <Link href={apiHref(version, appSlug, prev.id)} className="flex min-w-0 items-center gap-2 text-body text-text-secondary hover:text-primary">
              <ArrowLeft size={16} aria-hidden="true" className="shrink-0" /><span className="truncate">{prev.name}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={apiHref(version, appSlug, next.id)} className="flex min-w-0 items-center gap-2 text-body text-text-secondary hover:text-primary">
              <span className="truncate">{next.name}</span><ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            </Link>
          ) : <span />}
        </nav>
      )}
    </>
  );
}
