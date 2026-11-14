import Link from "next/link";
import { EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <EmptyState
      title="Không tìm thấy trang"
      description="API hoặc bộ API này không tồn tại (có thể đã đổi tên). Hãy dùng ô tìm kiếm phía trên hoặc quay lại trang tổng quan."
      action={<Link href="/" className="inline-flex h-control-md items-center rounded-md bg-primary px-4 text-body font-medium text-primary-fg hover:bg-primary-hover">Về trang tổng quan</Link>}
    />
  );
}
