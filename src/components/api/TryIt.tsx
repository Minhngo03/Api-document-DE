"use client";
/**
 * Tab "Thử API" ở trang chi tiết: gửi request thật tới API Base qua proxy /api/proxy/ và xem kết quả.
 * - Domain: base.vn / base.com.vn (dùng chung toàn web, lưu trong EnvProvider).
 * - Token: chỉ hiện ô của biến mà API này cần; mỗi người tự điền, lưu trên trình duyệt của họ (lib/tokens.ts).
 * - Tham số điền sẵn từ tài liệu, sửa được; {{biến}} khác lấy từ trang Biến môi trường.
 * - API Tạo/Sửa/Xóa: hỏi xác nhận trước khi gửi.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, RotateCcw, Send } from "lucide-react";
import { Alert, Badge, Button, Input, Modal, Table, TBody, Td, Textarea, Th, THead, Tr, controlClass, cn, type BadgeTone } from "@/components/ui";
import { useEnv } from "@/components/env/EnvProvider";
import { DomainSwitch } from "@/components/env/DomainSwitch";
import { KIND_LABEL, methodTone, TONE_SOLID } from "@/lib/format";
import {
  authVarsOf, buildRequest, draftFromApi, isAllowedHost, isAuthField,
  type Draft, type ProxyResponse, type Row,
} from "@/lib/request";
import type { ApiDoc } from "@/lib/schema";
import { CodeBlock } from "./CodeBlock";

const code = "font-mono text-caption";

const statusTone = (s: number): BadgeTone => (s >= 500 ? "danger" : s >= 400 ? "warning" : s >= 300 ? "info" : "success");
const fmtSize = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);
const pretty = (body: string) => {
  try { return JSON.stringify(JSON.parse(body), null, 2); } catch { return body; }
};
/** API Base thường trả HTTP 200 kèm {"code": 0, "message": "..."} khi lỗi — lấy ra để báo rõ. */
const baseError = (body: string): string | null => {
  try {
    const j = JSON.parse(body);
    return j && typeof j === "object" && j.code === 0 && typeof j.message === "string" ? j.message : null;
  } catch { return null; }
};

/** embedded: nằm trong danh sách endpoint — hệ thống và token đã chọn ở thanh trên (Authorize), không lặp lại. */
export function TryIt({ api, embedded = false }: { api: ApiDoc; embedded?: boolean }) {
  const { env, baseDomain, tokens, setToken } = useEnv();
  const H = embedded ? "h4" : "h2";
  const hClass = embedded ? "text-body font-semibold" : "text-h3";
  const [draft, setDraft] = useState<Draft>(() => draftFromApi(api));
  useEffect(() => setDraft(draftFromApi(api)), [api]);

  const authVars = useMemo(() => authVarsOf(api), [api]);
  const tokenOf = useMemo(() => new Map(tokens.map((t) => [t.name, t])), [tokens]);
  const [sessionOnly, setSessionOnly] = useState(false);
  const [showToken, setShowToken] = useState(false);
  // Đã lưu token "chỉ phiên này" cho API này thì giữ đúng lựa chọn đó.
  useEffect(() => {
    if (authVars.some((v) => tokenOf.get(v)?.persist === false)) setSessionOnly(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authVars]);

  const lookup = (k: string) => tokenOf.get(k)?.value ?? env[k];
  const built = useMemo(() => buildRequest(draft, baseDomain, lookup), [draft, baseDomain, tokenOf, env]); // eslint-disable-line react-hooks/exhaustive-deps
  // URL hiển thị: che token nếu token nằm trên query.
  const shownUrl = useMemo(
    () => buildRequest(draft, baseDomain, (k) => (authVars.includes(k) ? (tokenOf.get(k) ? "••••" : undefined) : env[k])).request.url,
    [draft, baseDomain, authVars, tokenOf, env],
  );

  let host = "";
  try { host = new URL(built.request.url).hostname; } catch {}
  const hostOk = built.request.url.startsWith("https://") && !!host && isAllowedHost(host);
  const missingAuth = built.missing.filter((m) => authVars.includes(m));
  const missingOther = built.missing.filter((m) => !authVars.includes(m));
  const canSend = hostOk && built.missing.length === 0;

  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ProxyResponse | null>(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const send = async () => {
    setConfirming(false);
    setSending(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/proxy/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(built.request) });
      const data = await res.json();
      if (!res.ok) setError(data.error || `Proxy trả lỗi ${res.status}.`);
      else setResult(data as ProxyResponse);
    } catch {
      setError("Không gọi được proxy. Kiểm tra server đang chạy và thử lại.");
    } finally {
      setSending(false);
    }
  };
  const onSend = () => (api.kind === "read" ? send() : setConfirming(true));

  const setRows = (part: "headers" | "query" | "body") => (rows: Row[]) => setDraft((d) => ({ ...d, [part]: rows }));
  const changeSessionOnly = (only: boolean) => {
    setSessionOnly(only);
    for (const v of authVars) { const t = tokenOf.get(v); if (t) setToken(v, t.value, !only); }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Hệ thống + URL */}
      <section className="flex flex-col gap-3">
        {!embedded && (
          <>
            <H className={hClass}>Hệ thống</H>
            <div className="flex flex-wrap items-center gap-3">
              <DomainSwitch />
              <span className="text-caption text-text-muted">Áp dụng cho mọi API khi gửi thử.</span>
            </div>
          </>
        )}
        <div className="flex items-start gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <span className={cn("shrink-0 rounded-sm px-2 font-mono text-caption font-semibold", TONE_SOLID[methodTone(built.request.method)])}>{built.request.method}</span>
          <code className="min-w-0 flex-1 break-all font-mono text-caption text-text">{shownUrl}</code>
        </div>
        {!hostOk && built.missing.length === 0 && (
          <Alert tone="warning" title="Endpoint này chưa gửi thử được">
            Chỉ hỗ trợ gửi tới <code className={code}>*.base.vn</code> và <code className={code}>*.base.com.vn</code> qua https.
          </Alert>
        )}
      </section>

      {/* Xác thực */}
      {!embedded && <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <H className={hClass}>Xác thực</H>
          {authVars.length > 0 && (
            <Button variant="ghost" size="sm" icon={showToken ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShowToken((s) => !s)}>
              {showToken ? "Ẩn token" : "Hiện token"}
            </Button>
          )}
        </div>
        {authVars.length === 0 ? (
          <p className="text-body text-text-secondary">Theo tài liệu, API này không cần token.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {authVars.map((v) => (
                <Input
                  key={v}
                  label={v}
                  type={showToken ? "text" : "password"}
                  value={tokenOf.get(v)?.value ?? ""}
                  onChange={(e) => setToken(v, e.target.value.trim(), !sessionOnly)}
                  placeholder="Dán token của bạn"
                  helper={tokenOf.get(v) ? (tokenOf.get(v)!.persist ? "Đã lưu trên trình duyệt này" : "Chỉ nhớ trong phiên này") : undefined}
                  autoComplete="off"
                  spellCheck={false}
                />
              ))}
            </div>
            <label className="flex items-center gap-2 text-body text-text-secondary">
              <input type="checkbox" checked={sessionOnly} onChange={(e) => changeSessionOnly(e.target.checked)} className="size-4 accent-primary" />
              Chỉ nhớ trong phiên này (đóng tab là mất)
            </label>
            <p className="text-caption text-text-muted">
              Token chỉ lưu trên trình duyệt của bạn, gửi kèm request qua proxy và không được lưu trên server. Xem hoặc xoá ở{" "}
              <Link href="/environment/" className="text-primary hover:underline">Biến môi trường</Link>.
            </p>
          </>
        )}
      </section>}

      {/* Tham số */}
      {draft.query.length > 0 && <RowsTable embedded={embedded} title="Query parameters" rows={draft.query} onChange={setRows("query")} />}
      {draft.headers.length > 0 && <RowsTable embedded={embedded} title="Headers" rows={draft.headers} onChange={setRows("headers")} />}
      {draft.body.length > 0 && <RowsTable embedded={embedded} title="Request body" rows={draft.body} onChange={setRows("body")} />}
      {draft.body.length === 0 && draft.raw && (
        <section className="flex flex-col gap-3">
          <H className={hClass}>Request body</H>
          <Textarea label="Body (raw)" rows={10} value={draft.raw} onChange={(e) => setDraft((d) => ({ ...d, raw: e.target.value }))} spellCheck={false} />
        </section>
      )}

      {built.skippedFiles.length > 0 && (
        <Alert tone="info">Field file chưa hỗ trợ gửi thử, sẽ bỏ qua: <code className={code}>{built.skippedFiles.join(", ")}</code>.</Alert>
      )}
      {missingAuth.length > 0 && (
        <Alert tone="warning" title="Chưa có token">Điền {missingAuth.map((m) => `{{${m}}}`).join(", ")} {embedded ? "bằng nút Authorize ở đầu trang" : "ở mục Xác thực"}.</Alert>
      )}
      {missingOther.length > 0 && (
        <Alert tone="warning" title="Còn biến chưa có giá trị">
          Sửa trực tiếp trong bảng tham số, hoặc lưu ở <Link href="/environment/" className="text-primary hover:underline">Biến môi trường</Link>:{" "}
          <code className={code}>{missingOther.map((m) => `{{${m}}}`).join(", ")}</code>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button icon={<Send size={16} />} onClick={onSend} loading={sending} disabled={!canSend}>Gửi request</Button>
        <Button variant="secondary" icon={<RotateCcw size={16} />} onClick={() => setDraft(draftFromApi(api))}>Khôi phục mẫu</Button>
        {api.kind !== "read" && <span className="text-caption text-text-muted">API loại {KIND_LABEL[api.kind]} — sẽ hỏi xác nhận trước khi gửi.</span>}
      </div>

      {/* Kết quả */}
      <section className="flex flex-col gap-3" aria-live="polite">
        <H className={hClass}>Kết quả</H>
        {error ? (
          <Alert tone="danger" title="Gửi không thành công">{error}</Alert>
        ) : result ? (
          <>
            <div className="flex flex-wrap items-center gap-3 text-caption text-text-secondary">
              <Badge tone={statusTone(result.status)}>{result.status} {result.statusText}</Badge>
              {baseError(result.body) !== null && <Badge tone="danger">Base báo lỗi: {baseError(result.body)}</Badge>}
              <span>{result.ms} ms</span>
              <span>{fmtSize(result.size)}</span>
              {result.contentType && <span className="font-mono">{result.contentType.split(";")[0]}</span>}
            </div>
            {result.location && <Alert tone="info">API trả về chuyển hướng tới <code className={code}>{result.location}</code> (proxy không tự đi theo).</Alert>}
            {result.truncated && <Alert tone="warning">Response lớn hơn 2 MB nên chỉ hiện phần đầu.</Alert>}
            <CodeBlock label="Response" text={pretty(result.body) || "(không có nội dung)"} />
          </>
        ) : (
          <p className="text-body text-text-secondary">{sending ? "Đang gửi…" : "Chưa gửi request nào."}</p>
        )}
      </section>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Gửi API thay đổi dữ liệu?"
        size="sm"
        footer={<><Button variant="secondary" onClick={() => setConfirming(false)}>Huỷ</Button><Button variant="danger" onClick={send}>Gửi</Button></>}
      >
        <p>
          API loại <strong className="font-medium text-text">{KIND_LABEL[api.kind]}</strong> sẽ chạy thật trên <strong className="font-medium text-text">{baseDomain}</strong> và có thể
          thay đổi dữ liệu:
        </p>
        <p className="mt-2 break-all font-mono text-caption text-text">{built.request.method} {shownUrl}</p>
      </Modal>
    </div>
  );
}

/** Bảng tham số sửa được: bật/tắt từng field, sửa giá trị. Field xác thực lấy từ mục Xác thực. */
function RowsTable({ title, rows, onChange, embedded }: { title: string; rows: Row[]; onChange: (rows: Row[]) => void; embedded: boolean }) {
  const H = embedded ? "h4" : "h2";
  const update = (i: number, patch: Partial<Row>) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  return (
    <section className="flex flex-col gap-3">
      <H className={embedded ? "text-body font-semibold" : "text-h3"}>{title}</H>
      <Table aria-label={title}>
        <THead><Tr><Th className="w-control-md">Gửi</Th><Th>Tên</Th><Th>Giá trị</Th><Th>Mô tả</Th></Tr></THead>
        <TBody>
          {rows.map((r, i) => {
            const auth = isAuthField(r.key);
            return (
              <Tr key={`${r.key}-${i}`}>
                <Td>
                  <input type="checkbox" checked={r.enabled} onChange={(e) => update(i, { enabled: e.target.checked })} aria-label={`Gửi ${r.key}`} className="size-4 accent-primary" />
                </Td>
                <Td><code className={cn(code, !r.enabled && "text-text-muted")}>{r.key}</code></Td>
                <Td>
                  {auth ? (
                    <span className="text-caption text-text-muted">{embedded ? "Lấy từ Authorize" : "Lấy từ mục Xác thực"}</span>
                  ) : r.file ? (
                    <span className="text-caption text-text-muted">File — chưa hỗ trợ gửi thử</span>
                  ) : (
                    <input
                      value={r.value}
                      onChange={(e) => update(i, { value: e.target.value })}
                      aria-label={`Giá trị ${r.key}`}
                      disabled={!r.enabled}
                      spellCheck={false}
                      className={cn(controlClass(), "h-control-sm font-mono")}
                    />
                  )}
                </Td>
                <Td className="text-caption text-text-secondary">{r.description}</Td>
              </Tr>
            );
          })}
        </TBody>
      </Table>
    </section>
  );
}
