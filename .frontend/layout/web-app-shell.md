# Layout — App Shell

Tham chiếu: Ant Design `Layout` (Header/Sider/Content), shadcn/ui `Sidebar` + dashboard block, Material navigation drawer.
Mọi app web dạng quản trị/nội bộ **bắt buộc** dùng đúng shell này. Mobile: xem `mobile-app-shell.md`. Code mẫu nằm trong thư mục stack, ví dụ `stacks/nextjs-tailwind/AppShell.tsx`.

## 1. Cấu trúc

```
┌──────────────────────────────────────────────────────────┐
│ Header  (h = header 56px, sticky, bg-surface, border-b)  │
├────────────┬─────────────────────────────────────────────┤
│ Sidebar    │ Content (bg-bg, scroll riêng)               │
│ 240px      │  ┌───────────────────────────────────────┐  │
│ (64px khi  │  │ PageHeader: breadcrumb, h1, actions   │  │
│  thu gọn)  │  ├───────────────────────────────────────┤  │
│ bg-surface │  │ Page body (max-w-content, gap-6)      │  │
│ border-r   │  └───────────────────────────────────────┘  │
└────────────┴─────────────────────────────────────────────┘
```

- Header + Sidebar **cố định**, chỉ vùng Content cuộn. Header `z-header`, Sidebar `z-sidebar`.
- Header trái → phải: nút thu gọn sidebar (mobile: hamburger) · logo/tên app · (khoảng trống) · tìm kiếm · thông báo · avatar menu.
- Sidebar: nhóm menu có tiêu đề nhóm (`text-caption text-text-muted`, uppercase không dùng), item cao `control-md`, icon 20px + chữ `text-body`. Item active: `bg-primary-subtle text-primary font-medium`. Hover: `bg-surface-hover`.
- Sidebar thu gọn còn 64px chỉ hiện icon + tooltip. Trạng thái thu gọn lưu vào localStorage.
- Tối đa 2 cấp menu. Cần sâu hơn → dùng tab trong trang.
- Content padding `p-6` (`p-4` dưới `md`). Nội dung `mx-auto max-w-content`. Trang form/cài đặt: `max-w-narrow`.

## 2. Responsive

| Breakpoint | Hành vi |
|---|---|
| `< md` (768) | Sidebar ẩn, mở dạng drawer từ trái (overlay). Bảng cuộn ngang hoặc chuyển thành danh sách card. Grid 1 cột |
| `md – lg` | Sidebar thu gọn mặc định (64px). Grid 2 cột |
| `≥ lg` | Sidebar mở 240px. Grid 3–4 cột |
| `≥ xl` | Content giới hạn `max-w-content` (1280) và căn giữa |

Thiết kế mobile-first: viết style gốc cho mobile, thêm `md:` `lg:` để mở rộng. Vùng chạm tối thiểu 40×40 trên mobile.

## 3. Page header

Mỗi trang có đúng một `PageHeader`:
1. Breadcrumb (`text-caption text-text-muted`) — bỏ ở trang cấp 1.
2. Hàng tiêu đề: `h1` bên trái (+ mô tả `text-lead text-text-secondary` bên dưới), nhóm action bên phải (tối đa 1 nút primary + tối đa 2 nút phụ; còn lại vào menu "…").
3. Tab (nếu có) nằm ngay dưới, `border-b`.
Khoảng cách PageHeader → body: `gap-6`.

## 4. Grid trong body

- Dùng CSS grid 12 cột ý niệm; thực tế dùng `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.
- Card thống kê (KPI): hàng trên cùng, `lg:grid-cols-4`.
- Bố cục 2 cột chi tiết: nội dung chính `lg:col-span-2` + panel phụ `lg:col-span-1`.
- Không lồng card trong card quá 1 cấp.

## 5. Các shell khác

| Loại trang | Shell |
|---|---|
| Đăng nhập / đăng ký / quên mật khẩu | Không header/sidebar. Căn giữa, card `w-full max-w-auth`; logo trên, form dưới |
| Trang công khai / landing | Header ngang trên cùng, không sidebar, section `max-w-content`, cách nhau `gap-12` |
| Trang lỗi 404/403/500 | Căn giữa trong Content (giữ shell), dùng pattern Empty State |
