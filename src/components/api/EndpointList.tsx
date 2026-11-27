"use client";
/**
 * Danh sách endpoint của một bộ API theo kiểu Swagger UI:
 * - Thanh trên: chọn hệ thống (base.vn / base.com.vn) + nút Authorize điền token một lần.
 * - Mỗi nhóm thu gọn được; mỗi endpoint là một dòng màu theo method, bấm để mở ngay tại chỗ.
 * - Mở ra: mô tả, tham số, response mẫu; nút "Thử API" chuyển sang form gửi request thật (TryIt).
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, ExternalLink, FlaskConical, X } from "lucide-react";
import { Badge, Button, cn } from "@/components/ui";
import { AuthorizeButton } from "@/components/env/AuthorizeModal";
import { DomainSwitch } from "@/components/env/DomainSwitch";
import { useEnv } from "@/components/env/EnvProvider";
import { apiHref, KIND_LABEL, KIND_TONE, methodTone, shortUrl, TONE_ROW, TONE_SOLID } from "@/lib/format";
import { authVarsOf } from "@/lib/request";
import type { ApiDoc, Version } from "@/lib/schema";
import { CodeBlock } from "./CodeBlock";
import { ParamTable } from "./ParamTable";
import { TryIt } from "./TryIt";

export type EndpointGroup = { name: string; apis: ApiDoc[] };
type Props = { version: Version; app: string; groups: EndpointGroup[] };

const labelOf = (a: ApiDoc) => (a.type === "guide" ? "GUIDE" : a.type === "webhook" ? "HOOK" : a.method || "API");

export function EndpointList({ version, app, groups }: Props) {
  const authVars = useMemo(() => [...new Set(groups.flatMap((g) => g.apis.flatMap(authVarsOf)))].sort(), [groups]);
  const [open, setOpen] = useState<string | null>(null);
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set());

  // Mở sẵn endpoint theo #id trên URL (dán link chia sẻ).
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && groups.some((g) => g.apis.some((a) => a.id === id))) {
      setOpen(id);
      requestAnimationFrame(() => document.getElementById(`ep-${id}`)?.scrollIntoView({ block: "start" }));
    }
  }, [groups]);

  const toggle = (id: string) => {
    const next = open === id ? null : id;
    setOpen(next);
    history.replaceState(null, "", next ? `#${encodeURIComponent(next)}` : location.pathname);
  };
  const toggleGroup = (g: string) =>
    setClosedGroups((s) => { const n = new Set(s); if (n.has(g)) n.delete(g); else n.add(g); return n; });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-body font-medium">Hệ thống</span>
          <DomainSwitch />
        </div>
        <AuthorizeButton vars={authVars} />
      </div>

      {groups.map((g) => {
        const collapsed = closedGroups.has(g.name);
        return (
          <section key={g.name} className="flex flex-col gap-3">
            <h2 className="border-b border-border pb-2">
              <button type="button" onClick={() => toggleGroup(g.name)} aria-expanded={!collapsed} className="flex w-full items-center gap-2 text-left text-h3 hover:text-primary">
                {collapsed ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                {g.name}
                <Badge tone="neutral" dot={false}>{g.apis.length}</Badge>
              </button>
            </h2>
            {!collapsed && (
              <ul className="flex flex-col gap-2">
                {g.apis.map((a) => (
                  <li key={a.id} id={`ep-${a.id}`} className="scroll-mt-header">
                    <Endpoint api={a} version={version} app={app} open={open === a.id} onToggle={() => toggle(a.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Endpoint({ api, version, app, open, onToggle }: { api: ApiDoc; version: Version; app: string; open: boolean; onToggle: () => void }) {
  const { resolve } = useEnv();
  const [trying, setTrying] = useState(false);
  const tone = api.type === "api" ? methodTone(api.method) : "neutral";
  const canTry = api.type === "api" && !!api.url;
  const panelId = `panel-${api.id}`;

  return (
    <div className={cn("overflow-hidden rounded-md border", TONE_ROW[tone])}>
      <h3>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={panelId} className="flex w-full items-center gap-3 px-3 py-2 text-left">
          <span className={cn("inline-flex min-w-12 shrink-0 justify-center rounded-sm px-2 py-1 font-mono text-caption font-semibold", TONE_SOLID[tone])}>{labelOf(api)}</span>
          {api.url && <code className="min-w-0 shrink truncate font-mono text-body font-medium text-text">{shortUrl(resolve(api.url))}</code>}
          <span className="min-w-0 flex-1 truncate text-body text-text-secondary">{api.name}</span>
          {api.deprecated && <Badge tone="warning" dot={false}>Deprecated</Badge>}
          {api.type === "api" && <Badge tone={KIND_TONE[api.kind]} className="hidden shrink-0 sm:inline-flex">{KIND_LABEL[api.kind]}</Badge>}
          {open ? <ChevronDown size={16} aria-hidden="true" className="shrink-0" /> : <ChevronRight size={16} aria-hidden="true" className="shrink-0" />}
        </button>
      </h3>

      {open && (
        <div id={panelId} className="flex flex-col gap-6 border-t border-border bg-surface p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-body font-medium text-text">{api.name}</span>
              {api.url && <code className="break-all font-mono text-caption text-text-muted">{resolve(api.url)}</code>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canTry && (
                <Button variant={trying ? "secondary" : "primary"} size="sm" icon={trying ? <X size={16} /> : <FlaskConical size={16} />} onClick={() => setTrying((t) => !t)}>
                  {trying ? "Huỷ thử" : "Thử API"}
                </Button>
              )}
              <Link href={apiHref(version, app, api.id)} className="inline-flex h-control-sm items-center gap-1 rounded-md px-3 text-body text-primary hover:underline">
                Chi tiết <ExternalLink size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {api.summary && <p className="whitespace-pre-wrap text-body text-text-secondary">{api.summary}</p>}

          {trying ? (
            <TryIt api={api} embedded />
          ) : (
            <Docs api={api} />
          )}
        </div>
      )}
    </div>
  );
}

/** Phần tài liệu rút gọn khi mở dòng (chưa bấm Thử API). */
function Docs({ api }: { api: ApiDoc }) {
  const params = [...api.query, ...api.params];
  const empty = !params.length && !api.body.length && !api.raw && !api.responses.length;
  return (
    <>
      {params.length > 0 && (
        <section className="flex flex-col gap-3">
          <h4 className="text-body font-semibold">Parameters</h4>
          <ParamTable params={params} caption="Parameters" />
        </section>
      )}
      {api.body.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h4 className="text-body font-semibold">Request body <span className="font-mono text-caption font-regular text-text-muted">{api.bodyMode}</span></h4>
          <ParamTable params={api.body} caption="Request body" />
        </section>
      ) : api.raw ? (
        <section className="flex flex-col gap-3">
          <h4 className="text-body font-semibold">Request body</h4>
          <CodeBlock label={api.bodyMode || "raw"} text={api.raw} />
        </section>
      ) : null}
      {api.responses.length > 0 && (
        <section className="flex flex-col gap-3">
          <h4 className="text-body font-semibold">Responses</h4>
          {api.responses.map((r, i) => (
            <CodeBlock key={i} label={[r.status && `HTTP ${r.status}`, r.name].filter(Boolean).join(" · ") || "Response"} text={r.example} />
          ))}
        </section>
      )}
      {empty && api.type === "api" && <p className="text-body text-text-secondary">Tài liệu không có tham số hay response mẫu. Loại: {KIND_LABEL[api.kind]}.</p>}
      {api.type !== "api" && <p className="text-body text-text-secondary">Mở “Chi tiết” để đọc đầy đủ nội dung.</p>}
    </>
  );
}
