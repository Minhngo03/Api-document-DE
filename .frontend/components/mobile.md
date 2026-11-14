# Components — khác biệt trên mobile

Quy tắc gốc ở `components.md` vẫn áp dụng (variant, trạng thái, nhãn nút...). File này chỉ ghi chỗ **khác** khi chạy React Native.

| Component | Điều chỉnh trên mobile |
|---|---|
| Button | Cao `control.md` = 44 (sm 36, lg 52). Chữ `body` semibold/medium. Trạng thái **pressed** (giảm opacity hoặc dùng `primaryActive`) thay cho hover. Nút chính full-width ở form |
| Input | Cao 44, chữ 16 (tránh iOS tự zoom). Bàn phím đúng loại (`email`, `numeric`, `phone`). Nút xoá nhanh nếu hợp lý |
| Select / DatePicker | Mở **bottom sheet** hoặc picker hệ điều hành, không dropdown nhỏ |
| Table | Không dùng bảng nhiều cột. Chuyển thành **danh sách card/hàng**: dòng chính (tiêu đề), dòng phụ (`caption`, `textMuted`), badge trạng thái bên phải |
| Modal | **Bottom sheet** (bo góc trên `xl`, kéo xuống để đóng). Xác nhận nguy hiểm: alert hệ điều hành hoặc sheet nhỏ với nút danger |
| Drawer phải | Thay bằng màn hình đẩy vào stack |
| Toast | Phía trên (dưới safe area), tự tắt 3–4s; lỗi chặn người dùng dùng banner cố định |
| Tabs | Segmented control (2–4 mục) hoặc tab cuộn ngang; không quá 5 |
| Badge, Card, Avatar | Cùng token, cùng radius; padding card `4` (16) |
| Tooltip | Không dùng (không có hover). Thông tin cần thiết hiển thị trực tiếp |

## Đụng chạm và phản hồi

- Mọi phần tử bấm được có vùng chạm ≥ 44×44 (dùng `hitSlop` nếu hình nhỏ hơn).
- Khoảng cách giữa hai vùng chạm cạnh nhau ≥ 8.
- Hành động quan trọng/nguy hiểm: không đặt sát mép dưới, tránh bấm nhầm.
- Có phản hồi ngay khi chạm (pressed state ≤ 100ms); tác vụ dài hiển thị tiến trình.
- Gesture (vuốt xoá, kéo thả) phải có cách thay thế bằng nút (a11y).

## Cấm

- `fontSize`, `padding*`, `margin*`, `borderRadius`, `color`, `backgroundColor` là số/chuỗi tự viết trong `StyleSheet`. Luôn lấy từ `theme` (`theme.space[4]`, `theme.typography.body`, `theme.colors.primary`...).
