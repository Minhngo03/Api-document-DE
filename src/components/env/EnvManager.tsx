"use client";
/** Trang quản lý biến môi trường dạng bảng: thêm, sửa, xoá; lưu ngay vào trình duyệt. */
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, Button, Input, Modal, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { ENV_PRESETS, useEnv } from "./EnvProvider";

const KEY_RE = /^\w+$/;
const code = "font-mono text-caption";
type Editing = { key: string; value: string; isNew: boolean };

export function EnvManager() {
  const { env, save } = useEnv();
  const [editing, setEditing] = useState<Editing | null>(null);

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
        Biến được thay vào <code className={code}>{"{{biến}}"}</code> trong URL và cURL ở trang chi tiết API. Không nhập token hoặc mật khẩu — cURL dùng biến shell cho thông tin xác thực.
      </Alert>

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
    </>
  );
}
