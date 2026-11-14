/**
 * Button — variant: primary | secondary | ghost | danger | link. Size: sm | md | lg.
 * Có hover, focus (vòng focus toàn cục từ tokens.css), disabled, loading (giữ nguyên độ rộng).
 * Nút chỉ có icon: bắt buộc truyền aria-label (TypeScript sẽ báo nếu thiếu).
 * Mỗi khu vực chỉ 1 nút primary. Xoá/huỷ không hoàn tác: dùng danger và luôn kèm xác nhận.
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg";

type Base = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  /** Icon đứng trước chữ, truyền dạng phần tử: icon={<Plus size={16} />} */
  icon?: ReactNode;
};
type WithLabel = Base & { children: ReactNode };
type IconOnly = Base & { children?: undefined; icon: ReactNode; "aria-label": string };
export type ButtonProps = WithLabel | IconOnly;

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover active:bg-primary-active",
  secondary: "border border-border-strong bg-surface text-text hover:bg-surface-hover",
  ghost: "bg-transparent text-text hover:bg-surface-hover",
  danger: "bg-danger text-primary-fg hover:opacity-90",
  link: "bg-transparent text-primary hover:underline",
};
const HEIGHT: Record<ButtonSize, string> = { sm: "h-control-sm", md: "h-control-md", lg: "h-control-lg" };
const SQUARE: Record<ButtonSize, string> = { sm: "w-control-sm", md: "w-control-md", lg: "w-control-lg" };
const PAD: Record<ButtonSize, string> = { sm: "px-3", md: "px-4", lg: "px-4" };

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="animate-spin motion-reduce:animate-none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, fullWidth, icon, children, className, disabled, ...rest },
  ref,
) {
  const isLink = variant === "link";
  const iconOnly = children === undefined;
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex items-center justify-center rounded-md text-body font-medium transition-colors",
        VARIANT[variant],
        !isLink && HEIGHT[size],
        !isLink && (iconOnly ? SQUARE[size] : PAD[size]),
        fullWidth && "w-full",
        loading ? "cursor-progress" : "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...rest}
    >
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
      <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>
        {icon}
        {children}
      </span>
    </button>
  );
});
