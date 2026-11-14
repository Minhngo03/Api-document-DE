# Accessibility — mức tối thiểu bắt buộc

Tham chiếu: WCAG 2.2 mức AA, Apple HIG, Material. Các cặp chữ/nền và viền input trong token được `node scripts/build.mjs` kiểm tra tự động (chữ ≥ 4.5:1, viền input ≥ 3:1, cả sáng lẫn tối); build lỗi nếu đổi màu làm tụt chuẩn. Ngoại lệ: `text-disabled` (WCAG miễn cho phần tử bị vô hiệu). Đừng tự giảm độ mờ chữ.

## Màu và hình ảnh

- Tương phản chữ/nền ≥ 4.5:1 (chữ ≥ 18px hoặc đậm ≥ 14px: ≥ 3:1). Thành phần UI (viền input, icon) ≥ 3:1.
- Không dùng màu là cách duy nhất để truyền thông tin: trạng thái luôn kèm icon hoặc chữ; biểu đồ có nhãn/hoa văn.
- Ảnh có nghĩa: `alt` mô tả. Ảnh trang trí: `alt=""` (web) / `accessible={false}` (mobile).
- Không có thông tin chỉ nằm trong ảnh.

## Bàn phím và focus (web)

- Mọi thứ bấm được đều dùng được bằng bàn phím; thứ tự Tab theo thứ tự đọc.
- Focus ring luôn hiện (`:focus-visible`), không bao giờ `outline: none` mà không thay thế.
- Modal/drawer: bẫy focus, Esc để đóng, trả focus về nút đã mở nó.
- Có liên kết "Bỏ qua tới nội dung" ở app có menu dài.

## Ngữ nghĩa và nhãn

- Mỗi input có label hiển thị (placeholder không thay được label). Lỗi gắn vào field (`aria-describedby` / `accessibilityHint`).
- Nút chỉ có icon có tên: `aria-label` (web) / `accessibilityLabel` (mobile).
- Dùng đúng thẻ: `button` cho hành động, `a` cho điều hướng, `h1–h3` đúng thứ bậc, `nav`, `main`, danh sách dùng `ul/li`.
- Trạng thái động (toast, lỗi, đang tải) thông báo qua `role="status"/"alert"` hoặc `aria-live`; mobile: `accessibilityLiveRegion`.

## Mobile

- Vùng chạm ≥ 44×44. Hỗ trợ cỡ chữ hệ thống; layout không vỡ ở 130%.
- Mọi gesture có cách thay bằng nút.
- Đặt `accessibilityRole` (button, header, link...) và `accessibilityState` (disabled, selected) cho thành phần tuỳ biến.
- Hỗ trợ VoiceOver/TalkBack: thứ tự đọc hợp lý, nhóm phần tử liên quan thành một.

## Chuyển động

- Tôn trọng `prefers-reduced-motion` (web) / `AccessibilityInfo.isReduceMotionEnabled` (mobile): tắt hoặc giảm animation lớn.
- Không nhấp nháy quá 3 lần/giây.

## Kiểm tra nhanh trước khi giao

- [ ] Dùng chỉ bàn phím hoàn thành được luồng chính
- [ ] Bật screen reader đọc được nút, field, lỗi
- [ ] Phóng chữ 200% (web) / 130% (mobile) không vỡ
- [ ] Tắt màu (grayscale) vẫn hiểu được trạng thái
