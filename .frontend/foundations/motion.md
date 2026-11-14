# Motion và hiệu năng cảm nhận

Token: `motion.durationFast` = 120ms, `durationBase` = 200ms, `ease`. Web: class `duration-fast|base`; mobile: `theme.motion`.

## Nguyên tắc

- Animation để **giải thích thay đổi** (thứ gì xuất hiện/biến mất/di chuyển đi đâu), không để trang trí.
- Hai thời lượng thôi: `fast` (120) cho hover, đổi màu, bật/tắt nhỏ; `base` (200) cho mở/đóng panel, modal, dropdown, chuyển trang. Không tự đặt số ms khác.
- Một đường cong (`ease`). Chỉ animate `opacity`, `transform` (và màu). Không animate `width/height/top/left` (giật, tốn).
- Vào nhanh, ra nhanh hơn; không bắt người dùng chờ animation xong mới thao tác.

## Dùng ở đâu

| Tình huống | Hiệu ứng |
|---|---|
| Hover/pressed của button, hàng bảng | Đổi màu nền, `fast` |
| Dropdown, popover, tooltip | Fade + dịch 4px, `fast` |
| Modal | Overlay fade + hộp scale 0.98→1, `base` |
| Drawer / bottom sheet / sidebar | Trượt từ cạnh, `base` |
| Toast | Trượt + fade vào, fade ra |
| Danh sách thêm/xoá hàng | Fade; không làm nhảy bố cục |
| Chuyển trang | Fade nhẹ hoặc không có (mobile: dùng chuyển cảnh mặc định của hệ thống) |

## Hiệu năng cảm nhận

- Dưới 100ms: không cần chỉ báo. 100ms–1s: trạng thái loading trong phần tử vừa bấm (nút loading). Trên 1s: skeleton đúng hình dạng nội dung. Tác vụ dài (> 10s): thanh tiến trình + có thể huỷ.
- Skeleton thay cho spinner toàn trang; không để bố cục nhảy khi dữ liệu về (giữ chiều cao chỗ trống).
- Phản hồi tức thì khi người dùng thao tác (optimistic update khi an toàn), hoàn tác được nếu sai.
- Ảnh: đặt kích thước trước, tải lười ngoài màn hình đầu.

## Giảm chuyển động

Khi hệ điều hành bật "reduce motion": bỏ dịch chuyển/scale, chỉ giữ fade ngắn hoặc đổi tức thì.
