# Rules — luật cứng & checklist

## A. Luật cứng (vi phạm = phải sửa trước khi giao)

1. **Không hardcode giá trị thiết kế.** Cấm: mã màu (`#fff`, `rgb()`), `px` tuỳ ý, font-family, `text-[..]`, `p-[..]`, `w-[..]`, class màu gốc Tailwind (`bg-blue-500`, `text-gray-600`...), `style={{...}}` cho màu/cỡ chữ/khoảng cách.
2. **Chỉ dùng token.** Web: class của preset/theme Tailwind hoặc CSS variable `--ds-*`. Mobile: `theme` từ `theme.native.ts`. Cần giá trị mới → thêm vào `tokens/tokens.json` rồi build; không viết cục bộ.
3. **Chỉ dùng 7 role chữ** (`text-display/h1/h2/h3/lead/body/caption`) và 3 weight.
4. **Spacing chỉ trên lưới 4px**: 1,2,3,4,6,8,12.
5. **Trang mới phải nằm trong App Shell** và khớp một Pattern. Không tự dựng header/sidebar riêng.
6. **Dùng component có sẵn** (`stacks/<stack>/ui/`, copy vào `src/components/ui/`) cho Button, Input, Select, Table, Modal, Toast, Badge... Không dựng lại bằng thẻ thô.
7. **Đủ trạng thái dữ liệu**: loading, empty, error, success.
8. **Mỗi loại một thư viện**: một bộ icon, một cơ chế toast, một thư viện form/validate — theo file stack của dự án. Không tự thêm cái thứ hai.
9. **Không thêm UI library mới** ngoài danh sách ở file stack (MUI, Ant, Chakra, Bootstrap, NativeBase...).
10. **Responsive & a11y** theo `layout/*-app-shell.md` và `accessibility/accessibility.md`.

Ngoại lệ: cần ngoại lệ → ghi comment `// design-exception: <lý do>` tại chỗ và báo người dùng. Không im lặng phá luật.

## B. Quy trình khi AI nhận yêu cầu UI

0. Chưa có dòng `team-frontend: wired` trong CSS/layout gốc → làm `.frontend/SETUP.md` trước.
1. Đọc `.frontend/README.md` → xác định loại trang → đọc Pattern + Layout tương ứng.
2. Liệt kê component sẽ dùng, đối chiếu `components.md`.
3. Viết code chỉ với token/class cho phép.
4. Chạy `node .frontend/scripts/check-design.mjs src` và checklist C.
5. Cuối câu trả lời: nêu ngắn gọn pattern đã chọn + mọi ngoại lệ.

## C. Checklist trước khi giao

- [ ] Không còn hex/rgb, `[..]` arbitrary value, class màu gốc Tailwind, `style={{}}` thiết kế
- [ ] Mỗi trang có đúng 1 `h1`; thứ bậc h1 > h2 > h3 không nhảy cấp
- [ ] Chỉ 1 nút primary nổi bật mỗi khu vực
- [ ] Mọi input có label, lỗi hiển thị dưới field
- [ ] Bảng/danh sách xử lý loading/empty/error
- [ ] Hover/focus/disabled có đủ cho phần tử tương tác
- [ ] Hoạt động ở 375px, 768px, 1280px (web); iPhone SE và màn hình lớn (mobile)
- [ ] Chữ tiếng Việt có dấu, không bị cắt; ngày/tiền đúng định dạng vi-VN
- [ ] Dark mode không vỡ màu (nếu app bật dark mode)

## D. Quản trị thay đổi

- Đổi **brand color / font / bo góc / spacing / kích thước layout** → chỉ sửa `tokens/tokens.json` ở **repo trung tâm**, chạy `node scripts/build.mjs`, rồi merge vào `main` (repo user tự cập nhật); các dự án chạy `npm update team-frontend-kit`. Không sửa file trong `tokens/generated/` và không sửa giá trị ngay trong dự án.
- Đổi **quy tắc** (layout, component, pattern) → sửa file `.md` tương ứng; ghi vào `CHANGELOG.md`.
- Thêm component mới vào kit → cập nhật `components.md` + thêm vào `components/ui`.
- Mọi thay đổi `.frontend/` đi qua pull request và có 1 người duyệt.
