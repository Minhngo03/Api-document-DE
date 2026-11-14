# Layout — Mobile (React Native / Expo)

Tham chiếu: Apple Human Interface Guidelines (tab bar, vùng chạm 44pt), Material 3 (bottom navigation, app bar). Token thật ở `tokens.json` → `mobile.*`, dùng qua `theme.native.ts`.

## Khác với web ở đâu (và vì sao)

| Chủ đề | Web | Mobile | Lý do |
|---|---|---|---|
| Điều hướng chính | Sidebar trái | **Tab bar dưới** (tối đa 5 tab) | Ngón cái với tới được |
| Chiều cao header | 56 | 52 | |
| Cỡ chữ body | 14 | **16** | Dễ đọc, iOS tự zoom input < 16 |
| Vùng chạm tối thiểu | 32–40 | **44×44** | Ngón tay không chính xác như chuột |
| Control (button/input) | 32 / 36 / 40 | 36 / **44** / 52 | |
| Padding màn hình | 24 | 16 | |
| Modal | Hộp thoại giữa | **Bottom sheet** | Dễ thao tác bằng một tay |
| Hover | Có | Không — dùng trạng thái pressed | |

Cùng tên role chữ (`caption/body/lead/h3/h2/h1/display`) và cùng lưới spacing 4px; **chỉ khác kích thước**.

## Cấu trúc màn hình

```
┌──────────────────────┐
│ Safe area (status)   │
│ Header 52 (tiêu đề,  │  ← Stack screen: nút back trái, action phải
│  back / action)      │
├──────────────────────┤
│ Content (cuộn),      │  ← padding ngang 16
│ gap-4 giữa block     │
├──────────────────────┤
│ Tab bar 56 + safe    │  ← chỉ ở màn hình gốc của tab
└──────────────────────┘
```

- Luôn bọc nội dung bằng safe area; không đặt cứng chiều cao theo thiết bị.
- Tab bar: icon 24 + nhãn `caption` (luôn có nhãn). Tab đang chọn dùng `primary`, còn lại `textMuted`.
- Màn hình con (chi tiết, form) đẩy vào stack, **không** hiện tab bar nếu là luồng nhập liệu.
- Danh sách: dùng danh sách ảo hoá (`FlatList`), hàng cao tối thiểu 44, vuốt-để-làm-mới khi dữ liệu từ server.
- Form: một cột, input cao `control.md` (44), nút chính full-width ở cuối (dính đáy, né bàn phím).
- Bàn phím: màn hình có input phải tránh bàn phím và cuộn tới field đang focus.

## Responsive

- Điện thoại: một cột. Máy tính bảng / xoay ngang (≥ 768): có thể dùng master–detail 2 cột; nếu app cần cả web/tablet thì tuân `web-app-shell.md`.
- Hỗ trợ cỡ chữ hệ thống (Dynamic Type): không khoá `allowFontScaling`, layout phải chịu được chữ lớn 130%.

## Trạng thái

Loading dùng skeleton hoặc `ActivityIndicator` trong nút; empty/error theo `patterns/patterns.md` §6. Phản hồi sau hành động dùng toast ngắn hoặc haptic nhẹ, không dùng alert hệ điều hành cho thông báo thường (chỉ dùng cho xác nhận nguy hiểm).
