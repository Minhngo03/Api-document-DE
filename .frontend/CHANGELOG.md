# Changelog

## 1.4.0 — 2026-11-13
- Cài bằng một lệnh: `npm install -D github:HienCao-Base/DE-design-system` tự copy `.frontend/` vào project và gộp chỉ dẫn vào CLAUDE.md, AGENTS.md... Cập nhật bằng `npm update team-frontend-kit`.
- `.frontend/VERSION` ghi phiên bản; cài lại cùng bản thì bỏ qua (không ghi đè).
- Bỏ thư mục `drop-in/` / `copy-vao-project/`: một repo duy nhất vừa là nơi sửa vừa là gói cài.
- Thêm GitHub Action kiểm tra build trên pull request.

## 1.3.2 — 2026-11-13
- Đổi tên thư mục `drop-in/` thành `copy-vao-project/` cho dễ hiểu (nội dung giữ nguyên).
- Ô nhập: một màu duy nhất khi focus (kiểu Ant Design); ô lỗi luôn đỏ, kể cả khi focus.

## 1.3.0 — 2026-11-13
- Web: thêm `DataTable` (+ `Table, THead, TBody, Tr, Th, Td, TablePagination`) và `Tabs`/`TabPanel`. DataTable có sẵn loading/rỗng/lỗi, sắp xếp, phân trang "x–y / tổng", hàng bấm được bằng bàn phím.
- Mobile: thêm `ListItem` (thay Table) và `SegmentedControl` (thay Tabs).
- `PageHeader`: bỏ viền dưới của khung `tabs` (Tabs đã tự có gạch chân) để không bị hai đường kẻ.

## 1.2.0 — 2026-11-13
- Thêm bộ component dùng chung. Web (`stacks/nextjs-tailwind/ui/`): Button, Input, Textarea, Select, Field, Badge, Card, Alert, Skeleton, EmptyState, ErrorState, Modal. Mobile (`stacks/react-native-expo/ui/`): Text, Button, Input, Badge, Card, Alert, Skeleton, EmptyState, ErrorState.
- Mobile: `Button.tsx` chuyển vào `ui/`; `useTheme()` có thêm `fonts` (regular/medium/semibold).
- Sửa preset Tailwind v3: `h-1..h-12` bị mất do ghi đè `height`; nay có lại (khớp v4).
- Chỉnh components.md: độ rộng modal khớp token (400 / 720).
- Chưa có: Dropdown, Tooltip, Avatar, Toast (web); BottomSheet, Select/DatePicker, Toast, Avatar (mobile).

## 1.1.0 — 2026-11-13
- Thêm `SETUP.md`: AI tự nối token vào project (người không code không phải sửa config).
- Thêm gói copy-vào-project (build sinh ra; lúc đó tên thư mục là `drop-in/`, từ 1.3.2 đổi thành `copy-vao-project/`).

## 1.0.0 — 2026-11-13
- Khởi tạo: tokens, foundations, app shell, components, patterns, rules, templates.
- Placeholder cần team chốt: màu brand (`color.light.primary` trong tokens.json), font (Inter).
- Token nguồn là JSON; sinh ra CSS, preset Tailwind v3/v4, theme React Native.
- Thêm mobile, nội dung, accessibility, dataviz, motion; tách thư viện sang `stacks/`.
