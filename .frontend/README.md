# .frontend — Quy chuẩn giao diện của team

Nguồn sự thật duy nhất cho mọi UI (web và mobile), kể cả vibe code. Chỉ là Markdown + JSON/CSS/TS: AI tool nào cũng đọc được.

**Với AI:** nếu chưa thấy dòng `team-frontend: wired` trong CSS/layout gốc của project → làm `SETUP.md` trước (tự làm, không hỏi người dùng). Sau đó đọc file này và chỉ đọc các file liên quan tới việc đang làm. Bắt buộc đọc `rules/rules.md`.

## Bản đồ

| Cần gì | Đọc |
|---|---|
| **Lần đầu trong project** (nối token vào code) | `SETUP.md` |
| Luật cứng, quy trình, checklist, đổi quy chuẩn | `rules/rules.md` |
| Màu, chữ, spacing, radius, shadow, icon | `foundations/foundations.md` |
| Biểu đồ | `foundations/dataviz.md` |
| Animation, loading, hiệu năng cảm nhận | `foundations/motion.md` |
| Bố cục web: header, sidebar, content, responsive | `layout/web-app-shell.md` |
| Bố cục mobile: tab bar, safe area, vùng chạm | `layout/mobile-app-shell.md` |
| Button, form, bảng, modal, toast, badge... | `components/components.md` |
| Khác biệt component trên mobile | `components/mobile.md` |
| Mẫu trang (list, detail, form, dashboard, login) + trạng thái | `patterns/patterns.md` |
| Giọng văn, định dạng ngày/tiền/số vi-VN | `content/content.md` |
| Accessibility tối thiểu | `accessibility/accessibility.md` |
| Thư viện + cách cài token + template code | `stacks/<stack>/stack.md` |
| Giá trị thật (màu, cỡ, spacing...) | `tokens/tokens.json` → `tokens/generated/*` |

## Chọn quy chuẩn theo việc

- **Dựng trang web mới:** rules → patterns → layout/web-app-shell → components → foundations → stack web.
- **Màn hình mobile:** rules → patterns → layout/mobile-app-shell → components/mobile → foundations → stack RN.
- **Chỉ sửa style/component nhỏ:** rules → foundations → components.
- **Làm biểu đồ:** thêm foundations/dataviz. **Có animation/loading:** thêm foundations/motion.

## Nguyên tắc

1. Không hardcode giá trị thiết kế; chỉ dùng token.
2. Một pattern cho mỗi trang, trong App Shell chuẩn.
3. Mỗi loại một thư viện (theo file stack).
4. Đổi giá trị thiết kế → `tokens/tokens.json` ở repo trung tâm của team, **không** sửa trong dự án.

## Kiểm tra

`node .frontend/scripts/check-design.mjs src` — bắt hex, arbitrary value, palette gốc Tailwind, số tự viết trong style RN, UI library ngoài chuẩn. Ngoại lệ có chủ đích: thêm comment `design-exception` trên dòng đó và báo người dùng.
