<!-- team-frontend:start -->
## Quy chuẩn giao diện (bắt buộc)

Mọi thay đổi UI/frontend (trang, component, layout, form, bảng, màn hình mobile) phải tuân thủ `.frontend/`:

0. Lần đầu trong project (hoặc chưa thấy dòng `team-frontend: wired` trong file CSS/layout gốc): làm theo `.frontend/SETUP.md` — tự làm, không hỏi người dùng.
1. Đọc `.frontend/README.md` (bản đồ), rồi `.frontend/rules/rules.md`.
2. Chọn đúng một Pattern trong `.frontend/patterns/patterns.md`; dựng trong App Shell (`.frontend/layout/`).
3. Chỉ dùng token và component theo `.frontend/foundations/` và `.frontend/components/`. Không hardcode màu, cỡ chữ, khoảng cách.
4. Chọn file stack phù hợp trong `.frontend/stacks/`.
5. Trước khi báo xong: chạy `node .frontend/scripts/check-design.mjs src` và rà checklist trong rules.md.

Không sửa `.frontend/` trong dự án này; thay đổi quy chuẩn thực hiện ở repo trung tâm của team rồi cập nhật lại.
<!-- team-frontend:end -->
