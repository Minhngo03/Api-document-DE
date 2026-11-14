"use client";
/**
 * Trạng thái dữ liệu bắt buộc: Skeleton (loading), EmptyState (rỗng), ErrorState (lỗi + Thử lại).
 * Ví dụ trong bảng/danh sách:
 *   loading ? <Skeleton className="h-control-lg w-full" />
 *   : error ? <ErrorState onRetry={refetch} />
 *   : items.length === 0 ? <EmptyState title="Chưa có đơn hàng" description="Tạo đơn đầu tiên." action={<Button>Tạo đơn hàng</Button>} />
 *   : <Bảng />
 */
import type { ReactNode } from "react";
import { Inbox, TriangleAlert } from "lucide-react";
import { Button } from "./Button";
import { cn } from "./cn";

/** Khối giả lập nội dung khi đang tải. Đặt đúng hình dạng nội dung thật; truyền className để chỉnh cỡ (h-control-*, w-full...). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-md bg-surface-hover motion-safe:animate-pulse", className ?? "h-control-sm w-full")} />;
}

export function EmptyState({
  icon, title, description, action, className,
}: { icon?: ReactNode; title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-4 py-12 text-center", className)}>
      <div className="text-text-muted" aria-hidden="true">{icon ?? <Inbox size={40} />}</div>
      <h3 className="text-h3">{title}</h3>
      {description && <p className="max-w-narrow text-body text-text-secondary">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Không tải được dữ liệu",
  description = "Đã có lỗi xảy ra. Vui lòng thử lại.",
  onRetry,
  className,
}: { title?: string; description?: string; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert">
      <EmptyState
        className={className}
        icon={<TriangleAlert size={40} />}
        title={title}
        description={description}
        action={onRetry && <Button variant="secondary" onClick={onRetry}>Thử lại</Button>}
      />
    </div>
  );
}
