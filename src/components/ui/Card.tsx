/**
 * Card — khung nội dung chuẩn. Có thể kèm tiêu đề (h3) và action góc phải.
 * Ví dụ: <Card title="Thông tin khách hàng" action={<Button variant="ghost" size="sm">Sửa</Button>}>...</Card>
 */
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export function Card({
  title, action, className, children, ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title?: string; action?: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-lg border border-border bg-surface p-6", className)} {...rest}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h3 className="text-h3">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
