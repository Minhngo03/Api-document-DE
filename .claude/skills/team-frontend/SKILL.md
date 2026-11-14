---
name: team-frontend
description: Quy chuẩn giao diện thống nhất của team (design system, layout, component, pattern; web và mobile). Dùng mỗi khi tạo hoặc sửa bất kỳ UI/frontend nào — trang, component, form, bảng, dashboard, layout, màn hình mobile — để mọi app có cùng font, màu, spacing và bố cục.
---

# Team Frontend Design System

UI do bất kỳ ai, bất kỳ AI tool nào tạo ra phải giống nhau. Quy chuẩn nằm trong `.frontend/` ở gốc dự án (nguồn sự thật duy nhất).

## Bước 0 — Có `.frontend/` chưa?

- Có → dùng bản đó (bản chuẩn của dự án; không sửa). Nếu chưa thấy dòng `team-frontend: wired` trong CSS/layout gốc → làm `.frontend/SETUP.md` trước (tự làm, không hỏi người dùng).
- Chưa → báo người dùng chạy `npm install -D github:HienCao-Base/DE-design-system` ở gốc dự án (hoặc `npx github:HienCao-Base/DE-design-system`), rồi làm tiếp.

## Quy trình cho mọi yêu cầu UI

1. Đọc `.frontend/README.md`, rồi `.frontend/rules/rules.md`. Chỉ đọc thêm file liên quan tới việc đang làm (bảng "Chọn quy chuẩn theo việc" trong README).
2. Xác định nền tảng (web hay mobile) từ `package.json`, đọc file stack tương ứng trong `.frontend/stacks/`.
3. Chọn đúng một Pattern; dựng trong App Shell của nền tảng đó. Không khớp pattern nào → hỏi người dùng, đừng tự bịa bố cục.
4. Viết code chỉ bằng token và component có sẵn.
5. Chạy `node .frontend/scripts/check-design.mjs src`, sửa hết vi phạm, rồi rà checklist ở `rules.md` mục C.
6. Cuối câu trả lời: nêu ngắn gọn pattern đã chọn và mọi ngoại lệ (`design-exception`).

## Luật cứng (tóm tắt — chi tiết ở rules.md)

- Không hardcode màu/px/font; web không dùng `text-[..]`, `p-[..]`, class màu gốc Tailwind, `style={{}}` thiết kế; mobile không viết số/màu trong `StyleSheet` (lấy từ `theme`).
- Chữ: 7 role `display/h1/h2/h3/lead/body/caption`; weight regular/medium/semibold. Spacing lưới 4px: 1,2,3,4,6,8,12.
- Màu theo vai trò (`bg`, `surface`, `border`, `text*`, `primary`, `success|warning|danger|info`); mỗi màn hình tối đa một nút primary.
- Mỗi loại một thư viện theo file stack; không thêm UI library mới.
- Mọi màn hình có dữ liệu xử lý đủ loading (skeleton), empty, error. UI tiếng Việt có dấu, định dạng vi-VN.
- Đổi brand/font/bo góc/kích thước → chỉ sửa `tokens/tokens.json` ở repo trung tâm của team; không đổi cục bộ trong dự án.
