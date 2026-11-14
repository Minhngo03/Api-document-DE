/**
 * Badge — nhãn trạng thái. Luôn có chữ (không chỉ màu).
 * Map chuẩn: Hoàn thành/Hoạt động → success · Chờ/Đang xử lý → warning · Lỗi/Từ chối/Quá hạn → danger
 *            Thông tin/Mới → info · Nháp/Không hoạt động → neutral · Nổi bật → primary
 */
import type { HTMLAttributes } from "react";
import { cn } from "./cn";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral" | "primary";

const TONE: Record<BadgeTone, string> = {
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  info: "bg-info-subtle text-info",
  primary: "bg-primary-subtle text-primary",
  neutral: "bg-surface-hover text-text-secondary",
};

export function Badge({
  tone = "neutral", dot = true, className, children, ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm px-2 py-1 text-caption font-medium", TONE[tone], className)} {...rest}>
      {dot && <span aria-hidden="true" className="size-2 rounded-full bg-current" />}
      {children}
    </span>
  );
}
