"use client";
/**
 * Field — khung chuẩn cho mọi ô nhập: nhãn trên, ô nhập giữa, gợi ý/lỗi dưới.
 * Thường không dùng trực tiếp: Input, Textarea, Select đã dùng sẵn Field.
 */
import { useId, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "./cn";

export type FieldProps = {
  label: string;
  helper?: string;
  /** Có lỗi thì hiện thông báo (tiếng Việt, nói rõ cách sửa) và viền đỏ. */
  error?: string;
  required?: boolean;
};

/** Dùng cho các control tự dựng: trả id và các thuộc tính a11y cần gắn vào control. */
export function useField(idProp: string | undefined, { helper, error, required }: Omit<FieldProps, "label">) {
  const auto = useId();
  const id = idProp ?? auto;
  const messageId = error || helper ? `${id}-msg` : undefined;
  return {
    id,
    controlProps: {
      id,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-required": required || undefined,
      "aria-describedby": messageId,
    },
  };
}

export function Field({
  id, label, helper, error, required, className, children,
}: FieldProps & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="text-body font-medium text-text">
        {label}
        {required && <span aria-hidden="true" className="text-danger"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} role="alert" className="flex items-center gap-1 text-caption text-danger">
          <CircleAlert size={14} aria-hidden="true" />
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-msg`} className="text-caption text-text-muted">{helper}</p>
      ) : null}
    </div>
  );
}

/** Class dùng chung của ô nhập (viền, nền, chữ, trạng thái). Chiều cao do từng control tự thêm. */
export const controlClass = (hasError?: boolean) =>
  cn(
    "w-full rounded-md border bg-surface px-3 text-body text-text placeholder:text-text-muted",
    "disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-text-disabled",
    hasError ? "border-danger" : "border-border-strong",
  );
