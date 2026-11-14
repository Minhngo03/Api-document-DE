# Foundations — Typography, Color, Spacing, Radius, Elevation

Tham chiếu: Ant Design (cỡ chữ gốc 14px, control 32/40), shadcn/ui (token theo vai trò), Tailwind (lưới 4px), Material và Apple HIG (mobile, vùng chạm).
Giá trị thật nằm ở `tokens/tokens.json` (nguồn duy nhất) và được sinh ra `tokens/generated/*`. Các cỡ dưới đây là của **web**; mobile dùng thang riêng, xem `layout/mobile-app-shell.md`. File này chỉ nói **dùng khi nào**.

## 1. Typography

| Role (class Tailwind) | Size/Line | Weight | Dùng cho |
|---|---|---|---|
| `text-display` | 30/38 | semibold | Số liệu lớn trên dashboard, hero trang login |
| `text-h1` | 24/32 | semibold | Tiêu đề trang (mỗi trang đúng 1 h1) |
| `text-h2` | 20/28 | semibold | Tiêu đề section lớn, tiêu đề modal |
| `text-h3` | 16/24 | semibold | Tiêu đề card, nhóm form |
| `text-lead` | 16/24 | regular | Mô tả dưới tiêu đề trang |
| `text-body` | 14/22 | regular | **Mặc định**: nội dung, input, button, bảng |
| `text-caption` | 12/20 | regular | Helper text, timestamp, nhãn phụ, badge |

Quy tắc:
- Chỉ 3 weight: regular / medium (nhãn, button, header cột) / semibold (tiêu đề). Cấm `font-bold`, `font-light`.
- Cấm cỡ chữ tuỳ ý (`text-[13px]`, `text-sm`, `text-lg`...). Chỉ dùng 7 role ở trên.
- Một font: `font-sans`. `font-mono` chỉ cho code, ID, số tài khoản.
- Tiếng Việt có dấu: không đặt line-height < 1.4; không `truncate` tiêu đề quan trọng mà không có tooltip.
- Số trong bảng/thống kê: thêm `tabular-nums`, căn phải.
- Độ dài dòng văn bản tối đa ~75 ký tự (`max-w-narrow` cho đoạn văn dài).

## 2. Color

Màu dùng theo **vai trò**, không theo tên màu.

| Vai trò | Class | Dùng cho |
|---|---|---|
| Nền app | `bg-bg` | Nền sau cùng của trang |
| Bề mặt | `bg-surface` | Card, bảng, header, sidebar, modal |
| Viền | `border-border` / `border-border-strong` | Phân tách / viền input |
| Chữ chính | `text-text` | Nội dung |
| Chữ phụ | `text-text-secondary` | Mô tả, nhãn phụ |
| Chữ mờ | `text-text-muted` | Placeholder, caption, timestamp |
| Brand | `bg-primary` + `text-primary-fg` | CTA chính, link, item đang chọn |
| Brand nhạt | `bg-primary-subtle text-primary` | Menu item active, tag |
| Thành công / Cảnh báo / Lỗi / Thông tin | `success` `warning` `danger` `info` (+ `-subtle`) | Trạng thái, alert, badge |

Quy tắc:
- Cấm hex/rgb/hsl trực tiếp, cấm palette gốc Tailwind (`blue-500`, `gray-200`, `red-600`). Mobile: lấy từ `theme.colors`, không viết màu trong StyleSheet.
- Mỗi màn hình tối đa **1 nút primary** ở cấp độ nổi bật nhất.
- Trạng thái không chỉ dựa vào màu: luôn kèm icon hoặc chữ (người mù màu).
- Tương phản chữ/nền ≥ 4.5:1 (đã đảm bảo với token; đừng tự giảm opacity chữ).
- Dark mode: tự đổi theo `[data-theme="dark"]`; cấm viết `dark:` với màu thô.

## 3. Spacing (lưới 4px)

Chỉ dùng bậc: `1(4) 2(8) 3(12) 4(16) 6(24) 8(32) 12(48)`.

| Tình huống | Giá trị |
|---|---|
| Icon ↔ chữ trong button | `gap-2` |
| Label ↔ input | `gap-2` |
| Giữa các field trong form | `gap-4` |
| Padding trong card | `p-4` (card nhỏ) / `p-6` (card chuẩn) |
| Giữa các card / section | `gap-6` |
| Padding vùng content | `p-6` (desktop) / `p-4` (< md) |
| Giữa các block lớn của trang | `gap-8` |

Cấm margin/padding tuỳ ý (`mt-[7px]`, `p-5`, `gap-7`). Ưu tiên `gap` của flex/grid thay vì margin từng phần tử.

## 4. Radius

`rounded-sm` 4 (badge, checkbox) · `rounded-md` 6 (button, input) · `rounded-lg` 8 (card, dropdown) · `rounded-xl` 12 (modal, drawer) · `rounded-full` (avatar, pill).
Phần tử lồng nhau: radius phần tử trong ≤ radius phần tử ngoài.

## 5. Elevation

Mặc định **phẳng + viền** (`border border-border`), không đổ bóng. Bóng chỉ cho thứ nổi lên trên nội dung:
`shadow-sm` card tương tác (hover) · `shadow-md` dropdown/popover · `shadow-lg` modal/drawer.

## 6. Icon

Một bộ icon duy nhất cho toàn team (tên bộ ghi ở file stack). Kích thước 16px (trong button/input/bảng), 20px (menu sidebar), 24px (empty state lớn hơn: 40). Stroke mặc định 1.5–2. Icon chỉ-icon phải có `aria-label`.
