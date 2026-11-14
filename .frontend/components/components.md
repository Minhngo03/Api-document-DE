# Components — quy chuẩn

File này mô tả **hành vi và kích thước**, không gắn với thư viện nào. Thư viện cụ thể (nếu dùng) ghi ở `stacks/<stack>/stack.md`. Dùng component đã có trong dự án trước, không tự viết lại. Phiên bản mobile: xem `components/mobile.md`.
Quy tắc chung: không tự đặt size/màu/radius trong component; dùng token. Cần biến thể mới → thêm vào `components/ui/*` (variant), không viết inline ở trang. **Code có sẵn:** `stacks/<stack>/ui/` (danh sách và cách dùng: xem `stack.md` của stack, mục "Component dùng chung").
Mọi component tương tác phải có đủ trạng thái: default · hover · focus-visible · active · disabled · loading.

## Button

| Variant | Style | Dùng cho |
|---|---|---|
| primary | `bg-primary text-primary-fg hover:bg-primary-hover` | Hành động chính (tối đa 1/khu vực) |
| secondary | `bg-surface border border-border-strong hover:bg-surface-hover` | Hành động phụ |
| ghost | trong suốt, `hover:bg-surface-hover` | Action trong bảng, toolbar |
| danger | `bg-danger text-primary-fg` | Xoá/huỷ không hoàn tác (luôn kèm xác nhận) |
| link | `text-primary hover:underline` | Điều hướng trong câu |

- Size: `sm` h-control-sm (32) · `md` h-control-md (36, mặc định) · `lg` h-control-lg (40). Chữ `text-body font-medium`. Padding ngang `px-4` (sm: `px-3`). Radius `rounded-md`.
- Icon + chữ: icon 16px, `gap-2`, icon đứng trước. Chỉ icon: vuông bằng chiều cao, có `aria-label` + tooltip.
- Loading: hiện spinner thay icon, giữ nguyên độ rộng, `disabled`. Không đổi chữ nút sang "Đang..." trừ khi cần.
- Nhãn: động từ cụ thể ("Lưu thay đổi", "Tạo đơn hàng"), không "OK", "Submit".

## Form

- Layout dọc: Label trên, input dưới, helper/lỗi dưới cùng. Field cách nhau `gap-4`. Nhóm field có `h3` + `gap-6` giữa nhóm.
- Label: `text-body font-medium`; bắt buộc đánh dấu `*` màu `text-danger`. Helper: `text-caption text-text-muted`. Lỗi: `text-caption text-danger` + viền `border-danger`, kèm icon.
- Input/Select/DatePicker: cao `control-md`, `rounded-md`, `border border-border-strong`, focus ring token, placeholder `text-text-muted`. Textarea tối thiểu 3 dòng.
- Form dài ≥ 2 cột: `grid md:grid-cols-2 gap-4`; field dài (mô tả, địa chỉ) `md:col-span-2`.
- Footer form: nút **Huỷ** (secondary) + **Lưu** (primary), căn phải, dính đáy khi form dài.
- Validate khi blur và submit. Focus vào field lỗi đầu tiên. Thông báo lỗi bằng tiếng Việt, nói rõ cách sửa.

## Table (dữ liệu)

- Bọc trong card `bg-surface border border-border rounded-lg`. Header hàng `bg-bg text-caption font-medium text-text-secondary`. Ô: `text-body`, padding `px-4 py-3`, viền ngang `border-b border-border`. Hover hàng: `bg-surface-hover`.
- Căn trái chữ, căn phải số/tiền, căn giữa trạng thái/checkbox. Cột action cuối cùng, nút ghost, hoặc menu "…".
- Toolbar phía trên bảng: tìm kiếm trái, bộ lọc + nút hành động phải.
- Phân trang dưới bảng (mặc định 20 dòng/trang, hiển thị "x–y / tổng"). Sắp xếp: icon mũi tên cạnh header cột.
- Luôn xử lý 4 trạng thái: loading (skeleton, không spinner toàn trang), rỗng (Empty State), lỗi (Error State + Thử lại), có dữ liệu.
- Mobile: cuộn ngang trong card (`overflow-x-auto`) hoặc chuyển thành list.

## Card

`bg-surface border border-border rounded-lg p-6`. Header card: `h3` trái, action phải. Không bóng mặc định. Card click được: thêm `hover:shadow-sm` + `cursor-pointer` + focus ring.
KPI card: nhãn `text-caption text-text-secondary`, số `text-display tabular-nums`, xu hướng `text-caption` màu success/danger kèm mũi tên.

## Badge / Tag trạng thái

`text-caption font-medium rounded-sm px-2 py-1`, nền `*-subtle`, chữ màu tương ứng, có chấm hoặc icon.
Map trạng thái chuẩn: Hoàn thành/Hoạt động → success · Chờ/Đang xử lý → warning · Lỗi/Từ chối/Quá hạn → danger · Thông tin/Mới → info · Nháp/Không hoạt động → neutral (`bg-surface-hover text-text-secondary`).

## Modal / Drawer / Popover

- Modal: `rounded-xl shadow-lg`, rộng 400 (xác nhận, `max-w-auth`) / 720 (form, `max-w-narrow`); overlay `bg-overlay`. Header `h2` + nút đóng; footer Huỷ + hành động chính căn phải. Đóng được bằng Esc và click overlay (trừ form đang nhập dở).
- Drawer (phải): xem/sửa chi tiết nhanh, rộng 480. Dùng khi vẫn cần nhìn danh sách phía sau.
- Xác nhận xoá: modal nhỏ nêu rõ đối tượng bị xoá, nút danger "Xoá", nút "Huỷ".
- Không mở modal trong modal.

## Toast & Alert

- Toast (phản hồi sau hành động): góc trên phải, tự tắt 4s (lỗi: không tự tắt). Tối đa 3 cùng lúc. Chỉ một cơ chế toast trong toàn app.
- Alert (inline trong trang): nền `*-subtle`, viền trái hoặc icon theo loại, tiêu đề `font-medium` + mô tả.
- Chọn: thành công/ lỗi nhẹ sau hành động → toast; lỗi chặn người dùng / thông tin cố định → alert.

## Tabs, Dropdown, Tooltip

- Tabs: gạch chân dưới cho tab active (`border-b-2 border-primary text-primary`), text-body font-medium. Không quá 6 tab.
- Dropdown menu: `rounded-lg shadow-md`, item cao `control-sm`, nhóm tách bằng viền; mục nguy hiểm đặt cuối, màu `text-danger`.
- Tooltip: chỉ bổ sung (nhãn icon, text bị cắt), không chứa thông tin thiết yếu.

## Avatar

Tròn (`rounded-full`), size 24/32/40. Không ảnh → chữ cái đầu trên `bg-primary-subtle text-primary`.
