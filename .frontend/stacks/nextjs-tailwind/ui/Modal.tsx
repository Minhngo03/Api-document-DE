"use client";
/**
 * Modal — hộp thoại dựa trên thẻ <dialog> gốc: tự có bẫy focus, đóng bằng Esc, trả focus về nút đã mở.
 * size="sm" cho xác nhận (vd. xoá), "md" cho form. Không mở modal trong modal.
 * Form đang nhập dở: truyền dismissible={false} để không đóng nhầm bằng Esc / click nền.
 *
 *   <Modal open={open} onClose={() => setOpen(false)} title="Xoá khách hàng?" size="sm"
 *          footer={<><Button variant="secondary" onClick={close}>Huỷ</Button><Button variant="danger">Xoá</Button></>}>
 *     Hành động này không thể hoàn tác.
 *   </Modal>
 */
import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "./cn";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: "sm" | "md";
  dismissible?: boolean;
  /** Nút ở chân modal, căn phải: Huỷ (secondary) + hành động chính. */
  footer?: ReactNode;
  children: ReactNode;
};

export function Modal({ open, onClose, title, size = "md", dismissible = true, footer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { if (!dismissible) e.preventDefault(); }}
      onClose={onClose}
      onClick={(e) => { if (dismissible && e.target === e.currentTarget) onClose(); }}
      className={cn(
        "m-auto w-full rounded-xl border border-border bg-surface p-0 text-text shadow-lg backdrop:bg-overlay",
        size === "sm" ? "max-w-auth" : "max-w-narrow",
      )}
    >
      {open && (
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className="text-h2">{title}</h2>
            <Button variant="ghost" size="sm" aria-label="Đóng" icon={<X size={16} />} onClick={onClose} />
          </div>
          <div className="text-body text-text-secondary">{children}</div>
          {footer && <div className="flex justify-end gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
