# Stack: Next.js (App Router) + Tailwind — web

Đây là **cách hiện thực** cho web. Quy chuẩn (màu, chữ, layout, component) ở các thư mục khác, không phụ thuộc file này. Đổi stack → chỉ thay file này.

## Thư viện (team chốt; chỉ dùng đúng bộ này)

| Việc | Thư viện | Bắt buộc? |
|---|---|---|
| Style | **Tailwind CSS** (v3 hoặc v4) | Có, nếu dùng preset |
| Icon | `lucide-react` | Một bộ duy nhất |
| Toast | `sonner` | Một cơ chế duy nhất |
| Form + validate | `react-hook-form` + `zod` | Một cách duy nhất |
| Component nền | shadcn/ui (Radix) | Tuỳ chọn |

Thay đổi bộ này → sửa bảng trên và mọi dự án cùng cập nhật.

## Cài token

Token đã được copy vào `.frontend/tokens/generated/` khi cài. Có hai cách, tuỳ phiên bản Tailwind (xem `package.json`).

**Tailwind v4** (mặc định của `create-next-app` mới) — `app/globals.css`:

```css
@import "tailwindcss";
@import "../.frontend/tokens/generated/tokens.css";
@import "../.frontend/tokens/generated/tailwind-v4.css";
```

**Tailwind v3** — `app/globals.css` thêm `@import "../.frontend/tokens/generated/tokens.css";` rồi trong `tailwind.config.ts`:

```ts
module.exports = {
  presets: [require("./.frontend/tokens/generated/tailwind.preset.cjs")],
  content: ["./src/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
};
```

Cả hai cách **ghi đè** thang mặc định: `text-sm`, `p-5`, `bg-blue-500`, `rounded-2xl` không còn tồn tại, nên sai chuẩn sẽ không ra style.

## Font

Cài font bằng `next/font` rồi gán vào `--ds-font-sans`, hoặc dùng stack hệ thống đã có trong token:

```tsx
// app/layout.tsx
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap", variable: "--font-inter" });
// <html lang="vi" className={inter.variable}>
// globals.css:  :root { --ds-font-sans: var(--font-inter, "Inter"), "Be Vietnam Pro", system-ui, sans-serif; }
```

(Bắt buộc có subset `vietnamese`.)

## Dark mode

Mặc định theo hệ điều hành. Ép bằng thuộc tính `data-theme="dark"|"light"` trên `<html>`.

## Template có sẵn

- `AppShell.tsx` — header + sidebar + content (copy vào `src/components/layout/`).
- `PageHeader.tsx` — breadcrumb, h1, action, tab.
- `ui/` — bộ component dùng chung (copy **nguyên thư mục** vào `src/components/ui/`).

Chúng chỉ dùng class của preset và `lucide-react`. Cần Tailwind ≥ 3.4 (dùng `size-*`).

## Component dùng chung (`ui/`)

Import: `import { Button, Input, Card } from "@/components/ui";` (hoặc đường dẫn tương đối). **Luôn dùng các component này, không tự dựng lại bằng thẻ thô.**

| Component | Dùng cho | Điểm chính |
|---|---|---|
| `Button` | Mọi nút | `variant` primary/secondary/ghost/danger/link · `size` sm/md/lg · `loading` · `icon` · `fullWidth`. Nút chỉ icon bắt buộc `aria-label` |
| `Input`, `Textarea`, `Select` | Ô nhập | Có sẵn `label`, `helper`, `error`, `required`. Dùng được với `{...register("x")}` của react-hook-form |
| `Field`, `useField` | Control tự dựng | Chỉ dùng khi cần ô nhập đặc biệt (DatePicker...) |
| `Badge` | Trạng thái | `tone` success/warning/danger/info/neutral/primary (map ở components.md) |
| `Card` | Khung nội dung | `title`, `action` tuỳ chọn |
| `Alert` | Thông báo cố định trong trang | `tone` info/success/warning/danger, `title` |
| `Skeleton`, `EmptyState`, `ErrorState` | Trạng thái loading / rỗng / lỗi | `ErrorState onRetry={...}` có sẵn nút Thử lại |
| `DataTable` | Bảng dữ liệu | Truyền `columns` + `rows`; tự xử lý loading/rỗng/lỗi; tuỳ chọn `sort`, `pagination`, `onRowClick`. Cần tuỳ biến: `Table, THead, TBody, Tr, Th, Td` |
| `Tabs`, `TabPanel` | Chuyển nội dung trong trang | `tabs`, `value`, `onChange`, `label`; đủ phím mũi tên. Truyền vào `tabs` của PageHeader được |
| `Modal` | Hộp thoại, xác nhận | `open`, `onClose`, `title`, `size` sm/md, `footer`; form đang nhập dở: `dismissible={false}` |

Ví dụ form:

```tsx
<Card title="Thông tin khách hàng">
  <Input label="Email" type="email" required error={errors.email?.message} {...register("email")} />
  <Select label="Nhóm" placeholder="Chọn nhóm"><option value="vip">VIP</option></Select>
  <div className="flex justify-end gap-2">
    <Button variant="secondary">Huỷ</Button>
    <Button type="submit" loading={isSubmitting}>Lưu thay đổi</Button>
  </div>
</Card>
```

**Chưa có** (làm sau, theo `components.md`): Dropdown, Tooltip, Avatar, Toast (dùng `sonner`). Cần cái nào → thêm vào `ui/` của repo trung tâm, đừng tự viết riêng trong dự án.

## Nếu dùng shadcn/ui

Preset đã có alias tên shadcn (`bg-background`, `text-foreground`, `bg-muted`, `border-input`, `bg-destructive`, `ring-ring`...) trỏ về cùng token. Khi `shadcn init`, **không** ghi đè biến màu của shadcn trong `globals.css` — giữ token của team làm nguồn duy nhất, và xoá khối biến `--background`, `--primary`... do shadcn sinh ra. Sau khi thêm component mới, chạy `node .frontend/scripts/check-design.mjs src` để bắt class ngoài chuẩn.

## Kiểm tra

`node .frontend/scripts/check-design.mjs src` (gắn vào pre-commit/CI).
