"use client";
/**
 * Trang Biến môi trường, lưu ngay vào trình duyệt:
 * - Hệ thống gửi thử: base.vn / base.com.vn.
 * - Token của tôi: xem (dạng che) và xoá token đã điền ở tab "Thử API".
 * - Danh sách biến không nhạy cảm: thêm, sửa, xoá.
 */
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, Badge, Button, EmptyState, Input, Modal, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { maskToken } from "@/lib/tokens";
import { DomainSwitch } from "./DomainSwitch";
import { ENV_PRESETS, useEnv } from "./EnvProvider";

const KEY_RE = /^\w+$/;
const code = "font-mono text-caption";
type Editing = { key: string; value: string; isNew: boolean };

export function EnvManager() {
  const { env, save, tokens, setToken, clearAllTokens } = useEnv();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const keys = [...ENV_PRESETS.map((p) => p.key), ...Object.keys(env).filter((k) => !ENV_PRESETS.some((p) => p.key === k))];
  const descOf = (k: string) => ENV_PRESETS.find((p) => p.key === k)?.desc ?? "Biến tuỳ chỉnh";
  const isPreset = (k: string) => ENV_PRESETS.some((p) => p.key === k);

  const keyError = editing?.isNew && editing.key ? (!KEY_RE.test(editing.key) ? "Chỉ gồm chữ, số, dấu gạch dưới" : keys.includes(editing.key) ? "Biến đã tồn tại" : "") : "";
  const canSave = !!editing && !!editing.key && !keyError && (!editing.isNew || !!editing.value.trim());

  const commit = () => {
    if (!editing || !canSave) return;
    const next = { ...env };
    const v = editing.value.trim();
    if (v) next[editing.key] = v; else delete next[editing.key];
    save(next);
    setEditing(null);
    toast.success("Đã lưu biến môi trường");
  };
  const remove = (k: string) => {
    const next = { ...env };
    delete next[k];
    save(next);
    toast.success(isPreset(k) ? "Đã xoá giá trị" : "Đã xoá biến");
  };

  return (
    <>
      <Alert tone="info" title="Lưu ngay trên trình duyệt này">
        Mọi thứ ở trang này chỉ nằm trên trình duyệt của bạn, mỗi người dùng có bộ riêng. Token chỉ được gửi kèm request khi bạn bấm “Gửi request” ở tab Thử API, không hiện trong cURL.
      </Alert>

      <section className="flex flex-col gap-3">
        <h2 className="text-h2">Hệ thống gửi thử</h2>
        <div className="flex flex-wrap items-center gap-3">
          <DomainSwitch />
          <span className="text-caption text-text-muted">
            Thay <code className={code}>{"{{domain}}"}</code> và đổi đuôi <code className={code}>*.base.vn</code> ↔ <code className={code}>*.base.com.vn</code> khi gửi thử.
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-h2">Token của tôi</h2>
          {tokens.length > 0 && <Button variant="secondary" icon={<Trash2 size={16} />} onClick={() => setConfirmClear(true)}>Xoá tất cả</Button>}
        </div>
        {tokens.length === 0 ? (
          <EmptyState title="Chưa lưu token nào" description="Mở một API, chọn tab “Thử API” và điền token ở mục Xác thực." />
        ) : (
          <Table aria-label="Token đã lưu">
            <THead><Tr><Th>Biến</Th><Th>Token</Th><Th>Lưu</Th><Th className="text-right">Thao tác</Th></Tr></THead>
            <TBody>
              {tokens.map((t) => (
                <Tr key={t.name}>
                  <Td><code className={code}>{`{{${t.name}}}`}</code></Td>
                  <Td><code className={code}>{maskToken(t.value)}</code></Td>
                  <Td><Badge tone={t.persist ? "neutral" : "info"}>{t.persist ? "Lâu dài" : "Phiên này"}</Badge></Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button variant="ghost" size="sm" aria-label={`Xoá ${t.name}`} icon={<Trash2 size={16} />} onClick={() => { setToken(t.name, "", t.persist); toast.success("Đã xoá token"); }} />
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </section>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h2">Danh sách biến</h2>
        <Button icon={<Plus size={16} />} onClick={() => setEditing({ key: "", value: "", isNew: true })}>Thêm biến</Button>
      </div>

      <Table>
        <THead><Tr><Th>Biến</Th><Th>Giá trị</Th><Th>Ý nghĩa</Th><Th className="text-right">Thao tác</Th></Tr></THead>
        <TBody>
          {keys.map((k) => (
            <Tr key={k}>
              <Td><code className={code}>{`{{${k}}}`}</code></Td>
              <Td>{env[k] ? <span className="break-all">{env[k]}</span> : <span className="text-text-muted">Chưa đặt</span>}</Td>
              <Td className="text-text-secondary">{descOf(k)}</Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" aria-label={`Sửa ${k}`} icon={<Pencil size={16} />} onClick={() => setEditing({ key: k, value: env[k] ?? "", isNew: false })} />
                  {(env[k] || !isPreset(k)) && (
                    <Button variant="ghost" size="sm" aria-label={`Xoá ${k}`} icon={<Trash2 size={16} />} onClick={() => remove(k)} />
                  )}
                </div>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.isNew ? "Thêm biến" : `Sửa ${editing?.key ?? ""}`}
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Huỷ</Button><Button onClick={commit} disabled={!canSave}>Lưu</Button></>}
      >
        {editing && (
          <div className="flex flex-col gap-4">
            {editing.isNew && (
              <Input label="Tên biến" placeholder="ten_bien" value={editing.key} error={keyError || undefined} onChange={(e) => setEditing({ ...editing, key: e.target.value })} autoComplete="off" />
            )}
            <Input
              label="Giá trị"
              helper={editing.isNew ? undefined : descOf(editing.key)}
              placeholder={`{{${editing.key || "ten_bien"}}}`}
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && commit()}
              autoComplete="off"
            />
          </div>
        )}
      </Modal>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Xoá tất cả token?"
        size="sm"
        footer={<><Button variant="secondary" onClick={() => setConfirmClear(false)}>Huỷ</Button><Button variant="danger" onClick={() => { clearAllTokens(); setConfirmClear(false); toast.success("Đã xoá tất cả token"); }}>Xoá</Button></>}
      >
        Xoá {tokens.length} token đã lưu trên trình duyệt này. Lần sau gửi thử API cần điền lại.
      </Modal>
    </>
  );
}
