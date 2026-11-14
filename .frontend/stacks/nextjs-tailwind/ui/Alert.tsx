/**
 * Alert — thông báo cố định trong trang (lỗi chặn người dùng, lưu ý quan trọng).
 * Phản hồi ngắn sau một hành động → dùng toast (sonner), không dùng Alert.
 */
import type { HTMLAttributes, ReactNode } from "react";
import { CircleCheck, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cn } from "./cn";

export type AlertTone = "info" | "success" | "warning" | "danger";

const TONE: Record<AlertTone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: "bg-info-subtle", icon: "text-info", Icon: Info },
  success: { box: "bg-success-subtle", icon: "text-success", Icon: CircleCheck },
  warning: { box: "bg-warning-subtle", icon: "text-warning", Icon: TriangleAlert },
  danger: { box: "bg-danger-subtle", icon: "text-danger", Icon: CircleAlert },
};

export function Alert({
  tone = "info", title, action, className, children, ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { tone?: AlertTone; title?: string; action?: ReactNode }) {
  const { box, icon, Icon } = TONE[tone];
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-lg border border-border p-4", box, className)}
      {...rest}
    >
      <Icon size={20} aria-hidden="true" className={cn("shrink-0", icon)} />
      <div className="flex flex-1 flex-col gap-1">
        {title && <p className="text-body font-medium text-text">{title}</p>}
        {children && <div className="text-body text-text-secondary">{children}</div>}
      </div>
      {action}
    </div>
  );
}
