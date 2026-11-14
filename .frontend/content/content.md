# Nội dung và ngôn ngữ

Áp dụng cho mọi chuỗi hiển thị trong UI (web và mobile).

## Giọng văn

- Tiếng Việt có dấu đầy đủ. Câu ngắn, chủ động, nói thẳng việc người dùng cần làm.
- Xưng hô trung tính (không "bạn/anh/chị" lẫn lộn). Một thuật ngữ cho một khái niệm trong toàn app (đã gọi "Đơn hàng" thì không đổi thành "Order" hay "Đơn mua" ở chỗ khác).
- Sentence case: "Tạo đơn hàng", không "TẠO ĐƠN HÀNG" và không "Tạo Đơn Hàng".

## Nút và nhãn

- Nút = động từ + đối tượng: "Lưu thay đổi", "Tạo đơn hàng", "Xoá khách hàng". Không "OK", "Submit", "Có".
- Nút huỷ luôn là "Huỷ". Nút đóng chỉ thông tin là "Đóng".
- Menu/tab: danh từ ngắn (≤ 3 từ).

## Thông báo

| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Thành công | Nói đã làm gì | "Đã lưu thay đổi." |
| Lỗi | Nói chuyện gì xảy ra + cách sửa. Không hiện mã lỗi/stack | "Không tải được danh sách. Kiểm tra kết nối rồi thử lại." |
| Lỗi field | Cụ thể, đặt dưới field | "Email chưa đúng định dạng, ví dụ ten@congty.vn." |
| Xác nhận xoá | Nêu đối tượng + hậu quả | "Xoá khách hàng Nguyễn Văn A? Không thể hoàn tác." |
| Empty | Giải thích + hành động tiếp theo | "Chưa có đơn hàng. Tạo đơn hàng đầu tiên." |

## Định dạng số liệu (vi-VN)

| Loại | Định dạng | Cách tạo |
|---|---|---|
| Ngày | `dd/MM/yyyy` | |
| Giờ | 24h `HH:mm` | |
| Ngày giờ | `dd/MM/yyyy HH:mm` | |
| Ngày tương đối | "5 phút trước", chỉ dưới 7 ngày; sau đó dùng ngày đầy đủ + tooltip/giờ | |
| Tiền | `1.234.567 ₫` (dấu chấm ngăn cách nghìn, ký hiệu sau) | `Intl.NumberFormat("vi-VN", {style:"currency", currency:"VND"})` |
| Số | `1.234,5` (phẩy thập phân) | `Intl.NumberFormat("vi-VN")` |
| Phần trăm | `12,5%` | |
| Số điện thoại | `0912 345 678` | |

Không tự viết hàm format rải rác: dùng một module `format` chung của dự án.

## Chuỗi và đa ngôn ngữ

- Chuỗi UI không rải trong JSX khi app có > 1 ngôn ngữ: dùng file i18n/constants.
- Không ghép chuỗi bằng cách nối; dùng placeholder để thứ tự từ đổi được.
- Chừa chỗ cho chữ dài hơn 30–40% khi dịch; không đặt chiều rộng cứng cho nhãn.
