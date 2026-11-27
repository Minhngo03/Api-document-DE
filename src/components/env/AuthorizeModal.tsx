"use client";
/**
 * Nút + hộp "Authorize" (giống Swagger): điền một lần các token mà bộ API này cần,
 * dùng cho mọi endpoint của trang. Token lưu trên trình duyệt của người dùng (lib/tokens.ts).
 */
import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, KeyRound, Lock, LockOpen } from "lucide-react";
import { Button, Input, Modal } from "@/components/ui";
import { useEnv } from "./EnvProvider";

export function AuthorizeButton({ vars }: { vars: string[] }) {
  const { tokens, setToken } = useEnv();
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const tokenOf = new Map(tokens.map((t) => [t.name, t]));
  const done = vars.filter((v) => tokenOf.has(v)).length;
  const sessionOnly = vars.some((v) => tokenOf.get(v)?.persist === false);
  const [session, setSession] = useState(sessionOnly);

  if (vars.length === 0) return null;
  const all = done === vars.length;

  const changeSession = (only: boolean) => {
    setSession(only);
    for (const v of vars) { const t = tokenOf.get(v); if (t) setToken(v, t.value, !only); }
  };

  return (
    <>
      <Button variant={all ? "secondary" : "primary"} icon={all ? <Lock size={16} /> : <LockOpen size={16} />} onClick={() => setOpen(true)}>
        Authorize{vars.length > 1 ? ` (${done}/${vars.length})` : all ? " ✓" : ""}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Token dùng để gửi thử"
        footer={<Button onClick={() => setOpen(false)}>Xong</Button>}
      >
        <div className="flex flex-col gap-4">
          <p className="text-body text-text-secondary">
            Điền một lần, dùng cho mọi endpoint ở trang này. Token chỉ lưu trên trình duyệt của bạn và được gửi kèm khi bấm “Gửi request”.
          </p>
          {vars.map((v) => (
            <Input
              key={v}
              label={v}
              type={show ? "text" : "password"}
              value={tokenOf.get(v)?.value ?? ""}
              onChange={(e) => setToken(v, e.target.value.trim(), !session)}
              placeholder="Dán token của bạn"
              helper={tokenOf.has(v) ? "Đã có token" : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-body text-text-secondary">
              <input type="checkbox" checked={session} onChange={(e) => changeSession(e.target.checked)} className="size-4 accent-primary" />
              Chỉ nhớ trong phiên này
            </label>
            <Button variant="ghost" size="sm" icon={show ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShow((s) => !s)}>
              {show ? "Ẩn token" : "Hiện token"}
            </Button>
          </div>
          <p className="flex items-center gap-2 text-caption text-text-muted">
            <KeyRound size={16} aria-hidden="true" />
            Xem hoặc xoá mọi token ở <Link href="/environment/" className="text-primary hover:underline">Biến môi trường</Link>.
          </p>
        </div>
      </Modal>
    </>
  );
}
