"use client";
/**
 * DataTable — bảng dữ liệu chuẩn: card bọc ngoài, header xám, hover hàng, căn trái chữ / phải số,
 * đủ 4 trạng thái (loading → skeleton, rỗng, lỗi + Thử lại, có dữ liệu), sắp xếp và phân trang tuỳ chọn.
 *
 *   <DataTable
 *     rowKey={(o) => o.id}
 *     rows={orders}
 *     loading={isLoading}
 *     error={isError}
 *     onRetry={refetch}
 *     empty={{ title: "Chưa có đơn hàng", action: <Button>Tạo đơn hàng</Button> }}
 *     columns={[
 *       { key: "code", header: "Mã đơn", cell: (o) => o.code },
 *       { key: "total", header: "Tổng tiền", align: "right", sortable: true, cell: (o) => formatVND(o.total) },
 *       { key: "status", header: "Trạng thái", align: "center", cell: (o) => <Badge tone="success">Hoàn thành</Badge> },
 *     ]}
 *     sort={sort} onSortChange={setSort}
 *     pagination={{ page, pageSize: 20, total, onPageChange: setPage }}
 *     onRowClick={(o) => router.push(`/orders/${o.id}`)}
 *   />
 *
 * Cột action cuối cùng: dùng Button ghost hoặc menu "…" (nhớ dừng lan truyền click: e.stopPropagation()).
 * Mobile: bảng cuộn ngang trong card; với dữ liệu nhiều cột, cân nhắc chuyển thành danh sách.
 * Cần bảng tuỳ biến hơn: dùng các phần tử thấp hơn bên dưới (Table, THead, TBody, Tr, Th, Td).
 */
import type { HTMLAttributes, KeyboardEvent, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { Button } from "./Button";
import { EmptyState, ErrorState, Skeleton } from "./States";
import { cn } from "./cn";

type Align = "left" | "center" | "right";
const ALIGN: Record<Align, string> = { left: "text-left", center: "text-center", right: "text-right" };

/* ---------- Phần tử thấp (tuỳ biến) ---------- */

export function Table({ className, children, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className={cn("w-full border-collapse text-left text-body", className)} {...rest}>{children}</table>
      </div>
    </div>
  );
}
export const THead = (p: HTMLAttributes<HTMLTableSectionElement>) => <thead {...p} />;
export const TBody = (p: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;

export function Tr({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn("border-b border-border last:border-b-0", className)} {...rest} />;
}

export function Th({ align = "left", className, ...rest }: ThHTMLAttributes<HTMLTableCellElement> & { align?: Align }) {
  return (
    <th
      scope="col"
      className={cn("whitespace-nowrap bg-bg px-4 py-3 text-caption font-medium text-text-secondary", ALIGN[align], className)}
      {...rest}
    />
  );
}

export function Td({ align = "left", className, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { align?: Align }) {
  return <td className={cn("px-4 py-3 text-body", ALIGN[align], align === "right" && "tabular-nums", className)} {...rest} />;
}

/* ---------- DataTable ---------- */

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Chữ: left (mặc định) · số/tiền: right · trạng thái/checkbox: center */
  align?: Align;
  sortable?: boolean;
};
export type SortState = { key: string; direction: "asc" | "desc" } | null;
export type Pagination = { page: number; pageSize: number; total: number; onPageChange: (page: number) => void };

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  empty?: { title: string; description?: string; action?: ReactNode };
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  pagination?: Pagination;
  onRowClick?: (row: T) => void;
  /** Số dòng skeleton khi đang tải. */
  skeletonRows?: number;
  /** Mô tả bảng cho screen reader. */
  caption?: string;
};

export function DataTable<T>({
  columns, rows, rowKey, loading, error, onRetry, empty, sort, onSortChange, pagination, onRowClick, skeletonRows = 5, caption,
}: Props<T>) {
  if (error) return <BorderedBox><ErrorState onRetry={onRetry} /></BorderedBox>;
  if (!loading && rows.length === 0) {
    return (
      <BorderedBox>
        <EmptyState title={empty?.title ?? "Chưa có dữ liệu"} description={empty?.description} action={empty?.action} />
      </BorderedBox>
    );
  }

  const nextSort = (key: string): SortState =>
    sort?.key !== key ? { key, direction: "asc" } : sort.direction === "asc" ? { key, direction: "desc" } : null;

  const onRowKey = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onRowClick?.(row); }
  };

  return (
    <div className="flex flex-col gap-3">
      <Table aria-busy={loading || undefined}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <THead>
          <Tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <Th
                  key={c.key}
                  align={c.align}
                  aria-sort={c.sortable ? (active ? (sort!.direction === "asc" ? "ascending" : "descending") : "none") : undefined}
                >
                  {c.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => onSortChange(nextSort(c.key))}
                      className={cn("inline-flex items-center gap-1 font-medium hover:text-text", c.align === "right" && "flex-row-reverse")}
                    >
                      {c.header}
                      {active ? (sort!.direction === "asc" ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />) : <ChevronsUpDown size={14} aria-hidden="true" />}
                    </button>
                  ) : (
                    c.header
                  )}
                </Th>
              );
            })}
          </Tr>
        </THead>
        <TBody>
          {loading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <Tr key={i}>
                  {columns.map((c) => (
                    <Td key={c.key}><Skeleton className="h-3 w-full" /></Td>
                  ))}
                </Tr>
              ))
            : rows.map((row) => (
                <Tr
                  key={rowKey(row)}
                  className={cn("hover:bg-surface-hover", onRowClick && "cursor-pointer")}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (e) => onRowKey(e, row) : undefined}
                >
                  {columns.map((c) => (
                    <Td key={c.key} align={c.align}>{c.cell(row)}</Td>
                  ))}
                </Tr>
              ))}
        </TBody>
      </Table>
      {pagination && !loading && <TablePagination {...pagination} />}
    </div>
  );
}

function BorderedBox({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-border bg-surface">{children}</div>;
}

/** Phân trang: hiện "x–y / tổng" + nút trước/sau. Mặc định 20 dòng/trang. */
export function TablePagination({ page, pageSize, total, onPageChange }: Pagination) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-caption text-text-secondary" aria-live="polite">{from}–{to} / {total}</p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" aria-label="Trang trước" icon={<ChevronLeft size={16} />} disabled={page <= 1} onClick={() => onPageChange(page - 1)} />
        <span className="text-caption text-text-secondary">Trang {page} / {pages}</span>
        <Button variant="secondary" size="sm" aria-label="Trang sau" icon={<ChevronRight size={16} />} disabled={page >= pages} onClick={() => onPageChange(page + 1)} />
      </div>
    </div>
  );
}
