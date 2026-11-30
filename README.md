# Data Service — Tra cứu API Base

Cổng tra cứu tài liệu API nội bộ (Base 1.0 và Base 3.0): tìm nhanh endpoint, xem tham số, request body, cURL và response mẫu.

Next.js (App Router) + Tailwind theo design system của team (`.frontend/`). Dữ liệu tài liệu API nằm trong repo (`data/`). Luồng gửi và duyệt demo chạy trên máy chủ Next.js.

## Chạy

```powershell
npm install
npm run dev        # http://localhost:3000
npm run build
npm start          # chạy bản đã build bằng Next.js
npm run check:design   # kiểm tra tuân thủ design system (phải "Không có vi phạm")
```

## Trợ lý API trên máy local

Chạy website trên loopback và đặt `DEMO_LOCAL_CLAUDE=1` trong `.env.local` để Trợ lý API dùng phiên Claude Code của người đang chạy website. Nếu máy không tự tìm thấy CLI, đặt `DEMO_CLAUDE_CLI` thành đường dẫn tới chương trình Claude Code. Đăng nhập bằng `claude auth login`. Khi Claude chưa sẵn sàng, trợ lý vẫn hiển thị các tài liệu tra được. Tùy chọn này dành cho bản local cá nhân.

## Đăng demo với Claude Desktop

1. Chạy Next.js trên loopback. Đặt `DEMO_LOCAL_CONNECTION=1`, `DEMO_LOCAL_PUBLISHER_NAME` và mật khẩu ngẫu nhiên `DEMO_LOCAL_PUBLISHER_PASSWORD` trong `.env.local`.
2. Thêm mục trong `tools/claude-desktop.demo.example.json` vào cấu hình MCP của Claude Desktop, chỉnh đường dẫn cho đúng máy rồi khởi động lại Claude. Connector mặc định gọi localhost cổng 3033.
3. Đăng nhập tại `/demo/gui/` để cấp quyền cho connector trên máy này. Trong Claude, gửi “Đăng demo này: …” và link HTTPS trực tiếp tới MP4. Claude gọi công cụ `publish_integration_demo`, nhận lại link đã xuất bản. Quyền hỏi trước khi gọi do Claude quản lý.

Demo mới lưu tên người đăng và nội dung trong `.demo-store/` (có thể đặt kho dữ liệu demo bằng `DEMO_STORE_DIR`). Route quản trị cũ chỉ dành cho các bản chờ đã tồn tại. Đây là kết nối một tài khoản trên máy local. Bản dùng chung cần connector HTTPS với xác thực riêng cho từng người và kho lưu lâu dài. Video đính kèm cần được tải lên kho video trước để có link MP4.

## Cấu trúc

```
src/app/             routes: /  ·  /[v1|v3]  ·  /[v1|v3]/[app]  ·  /[v1|v3]/[app]/[api]  ·  /demo
src/components/      layout/ (AppShell, PageHeader) · ui/ (từ .frontend, không tự viết lại)
                     search/ (ô tìm + lọc ở header) · api/ (trang chi tiết) · env/ (biến môi trường) · home/
src/lib/             schema.ts (kiểu dữ liệu) · search.ts · curl.ts · data.ts (đọc data/ lúc build)
data/                apps.json + apps/<v1|v3>-<app>.json   ← dữ liệu API (đã chuẩn hoá)
public/              search-index.json (chỉ mục tìm kiếm) · legacy-map.json (link cũ → trang mới)
tools/               công cụ nhập/đồng bộ dữ liệu (Node, chạy local, không thuộc web)
```

Mỗi API có một URL riêng, chia sẻ được: `/v1/hrm/hrm-5/`, `/v3/sales/ping/`. Link cũ dạng `#hrm-5`, `#rework-item-…`, `#base-1-0` tự chuyển sang URL mới khi mở trang chủ.

## Tìm kiếm

`/` hoặc `Ctrl + K` để vào ô tìm · tìm không cần gõ dấu, nhiều từ, xếp hạng theo tên, tô sáng chỗ khớp · `↑ ↓` chọn, `Enter` mở, `Esc` đóng. Bộ lọc Phiên bản / App: đang có từ khoá thì chỉ thu hẹp kết quả; chưa có từ khoá thì chuyển sang trang danh mục. Từ khoá và bộ lọc nằm trên URL (`?q=&v=&app=`).

## Dữ liệu

Có 5 nguồn khác định dạng (Postman collection, Rework 3.0, BPM, Project, Asset). `tools/normalize.mjs` gộp thành **một schema** (`src/lib/schema.ts`):

```powershell
npm run normalize   # ghi data/, public/search-index.json, public/legacy-map.json
npm run verify      # id duy nhất, chỉ mục khớp dữ liệu, mọi link cũ trỏ tới trang tồn tại
```

Đọc từ `tools/dist/` (kết quả của `tools/import.cjs`; thiếu thì báo lỗi). Bản web tĩnh cũ nằm trong lịch sử git (commit `4207d2c`, thư mục `public/`). Sau khi chạy lại, `npm run build` để sinh các trang.

### Nhập / đồng bộ từ Postman, Rework

Các script trong `tools/` (cần chạy từ thư mục đó hoặc `node tools/<tên>.cjs`):

```powershell
node tools/import.cjs                    # nhập lại mọi bộ khai báo trong tools/sources.json
node tools/import.cjs hrm goal           # chỉ nhập lại các bộ này
node tools/import.cjs --add "CRM Public API.postman_collection.json" --slug crm --name CRM
```

- Bộ Postman khai báo trong `tools/sources.json`; file nguồn đọc từ `sourceDir` (mặc định `C:/Users/Admin/Downloads`) hoặc biến `API_SOURCE_DIR`.
- Gộp nhiều app trong một collection: `--folder "<thư mục cấp 1>"`; bỏ request rác: `"exclude": [...]` trong `sources.json`.
- Tài liệu nền Rework apidocs: `node tools/convert-rework-apidocs.cjs <url> tools/sources/<slug>.postman_collection.json "<Tên>"` rồi `node tools/import.cjs <slug>`.
- Token/password trong nguồn được che; script dừng nếu còn sót giá trị nhạy cảm.
- Các importer ghi vào `tools/dist/` — sau đó chạy `npm run normalize`.
- `tools/test-apis.cjs` gọi thử API **đọc** bằng token thật (`--init-env` tạo `.env`, đã nằm trong `.gitignore`). Công cụ local, không đưa vào web.

> Lưu ý: các script cũ trong `tools/` (`preview.cjs`, `build-public.cjs`, `import-*.cjs`…) được viết cho web tĩnh cũ; những phần liên quan tới `public/` cũ không còn tác dụng.

## Biến môi trường

Nút **Biến môi trường** ở header lưu các biến không nhạy cảm (`domain`, `bpm_base_url`, `service_id`, …) trong trình duyệt và thay vào `{{biến}}` trong URL, cURL. Không nhập token hoặc mật khẩu.

## Quy chuẩn giao diện

Mọi thay đổi UI tuân thủ `.frontend/` (đọc `.frontend/README.md`). Không sửa `.frontend/` trong dự án này.
