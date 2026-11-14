# Patterns — mẫu trang & trạng thái

Mỗi trang mới phải khớp với một trong các mẫu dưới đây. Không khớp → hỏi người dùng trước khi tự sáng tạo bố cục.

## 1. Trang danh sách (List)

```
PageHeader: h1 "Đơn hàng" · [Xuất file] [+ Tạo đơn hàng]
Toolbar:    [Tìm kiếm…]  [Bộ lọc: Trạng thái ▾] [Ngày ▾]
Table card: bảng + phân trang
```
Click dòng → trang chi tiết (hoặc drawer). Bộ lọc phản ánh trên URL (query string) để chia sẻ/quay lại được.

## 2. Trang chi tiết (Detail)

PageHeader: breadcrumb, h1 = tên đối tượng + Badge trạng thái, action (Sửa primary, "…" cho Xoá).
Body `lg:grid-cols-3`: cột chính (2/3) chứa các card thông tin/tab; cột phụ (1/3) chứa metadata, lịch sử hoạt động.

## 3. Trang tạo / sửa (Form)

`max-w-narrow`, các nhóm field trong card, footer dính đáy [Huỷ] [Lưu]. Rời trang khi có thay đổi chưa lưu → hỏi xác nhận.

## 4. Dashboard

Hàng KPI `grid lg:grid-cols-4 gap-6` → hàng biểu đồ `lg:grid-cols-3` (biểu đồ chính `col-span-2`) → bảng "gần đây". Biểu đồ dùng bảng màu: primary + `info` `success` `warning`; trục/lưới `text-text-muted`/`border-border`; luôn có chú giải và tooltip. Mỗi card biểu đồ có tiêu đề `h3` và khoảng thời gian.

## 5. Đăng nhập

Căn giữa dọc-ngang trên `bg-bg`. Card `p-8 rounded-xl`, logo, `h1`, form (email, mật khẩu, "Quên mật khẩu?" link), nút primary full-width `lg`.

## 6. Trạng thái bắt buộc (mọi màn hình có dữ liệu)

| Trạng thái | Cách thể hiện |
|---|---|
| Loading | Skeleton đúng hình dạng nội dung (`bg-surface-hover rounded-md animate-pulse`). Không spinner toàn trang; spinner chỉ trong nút |
| Empty | Icon 40px `text-text-muted` + `h3` + mô tả `text-text-secondary` + 1 nút hành động. Căn giữa trong card |
| Error | Alert danger hoặc Empty-style: nêu lỗi dễ hiểu + nút "Thử lại". Không hiển thị stack trace/mã lỗi thô |
| No-permission | Giống Empty: "Bạn không có quyền truy cập" + liên hệ quản trị |
| Success sau hành động | Toast thành công |
| Đang lưu | Nút loading + disable form |

## 7. Nội dung và accessibility

Xem `content/content.md` (giọng văn, định dạng ngày/tiền) và `accessibility/accessibility.md`.
