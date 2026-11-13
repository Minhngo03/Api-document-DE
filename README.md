# BPM API Explorer

Trang tra cứu 17 request BPM (12 endpoint duy nhất), trích từ bộ Postman người dùng cung cấp.

## Chạy local

```powershell
cd D:\Workapp\bpm-api-explorer
node preview.cjs
```

Mở http://localhost:4180. Không cần cài thư viện để chạy trang.

## Tính năng

- Danh mục và tìm kiếm theo tên, endpoint, mô tả, tham số.
- Phân nhóm tra cứu / tạo công việc / cập nhật và xử lý.
- Headers, request body gốc, bảng trường được suy ra từ ví dụ.
- Tạo và sao chép cURL; thay biến cấu hình không nhạy cảm trong trình duyệt.
- Tải catalog JSON đã loại bỏ giá trị token/password trong header.
- Layout responsive.

Trang hiện dùng để tra cứu và chuẩn bị request; chưa có proxy backend hoặc nút gửi API thật. Không chạy Postman pre-request/test scripts. Collection không có response mẫu nên không dựng response giả.

`prepare.cjs` tạo lại catalog BPM (`dist/catalog.json`) từ file Postman gốc trên máy. Chạy `node prepare.cjs` nếu cần nhập lại.

## Import bộ API từ Postman

Mọi bộ Postman (trừ BPM) được khai báo trong `sources.json` và nhập bằng một lệnh duy nhất:

```powershell
node import.cjs                    # nhập lại tất cả bộ trong sources.json
node import.cjs hrm goal           # chỉ nhập lại các bộ này
node import.cjs --add "CRM Public API.postman_collection.json" --slug crm --name CRM
                                   # thêm bộ mới vào sources.json rồi nhập
```

- Collection gộp nhiều app: thêm `--folder "<tên thư mục cấp 1>"` (hoặc `"folder"` trong `sources.json`) để lấy riêng một app.
- Bỏ thư mục/request rác: thêm `"exclude": ["Tên thư mục", "New Request"]` vào mục trong `sources.json`. Request không có URL luôn bị bỏ.
- Tài liệu trên nền Rework apidocs (`*.apidocs.rework.site`, không có Postman): chuyển sang Postman trước rồi import như thường:
  `node convert-rework-apidocs.cjs https://basecrm-standard.apidocs.rework.site sources/crm.postman_collection.json "Base CRM"` rồi `node import.cjs crm`. Trang nhúng sẵn toàn bộ cây API trong biến `Client` (folders, requests, documents) nên chỉ cần một lần tải trang.
- File nguồn đọc từ `sourceDir` trong `sources.json` (mặc định `C:/Users/Admin/Downloads`), hoặc đường dẫn tuyệt đối trong `file`. Đổi thư mục tạm thời bằng biến `API_SOURCE_DIR`.
- Parser dùng chung `normalizePostman` trong `sync-engine.cjs` (giữ cây thư mục, query, body, auth, response mẫu; che token/password). Biến token được đổi thành `{{<slug>_access_token}}`.
- Trước khi ghi, script so mọi giá trị khóa nhạy cảm trong file gốc với kết quả; nếu còn sót thì dừng và không ghi file của bộ đó.
- Kết quả: `dist/collections/<slug>.json` và danh mục `dist/collections/index.json`.
- Giao diện: `dist/imported-collections.js` đọc `index.json` và hiển thị mọi bộ. Thêm bộ mới không cần sửa HTML hay JS. Thứ tự hiển thị theo `base-v1.json` nếu tên trùng, ngược lại theo `sources.json`.
- Id request dạng `<slug>-<số thứ tự>` nên link `#hrm-5` giữ nguyên sau khi nhập lại, miễn thứ tự request trong collection không đổi.

Các file `dist/<slug>-v1.js`, `dist/<slug>-v1.json`, `import-account.cjs`, `import-wework.cjs`, `import-more-v1.cjs` là bản cũ, không còn được dùng; có thể xóa.

Kiểm tra: Node syntax check và Playwright với 17 request, tìm kiếm, chuyển trang/tab cURL, lưu biến môi trường, viewport mobile và không có page error.

Hosting Sites đã đăng ký nhưng chưa triển khai được do môi trường không kết nối được `git.chatgpt-team.site:443`.

## Test API với token thật

1. `node test-apis.cjs --init-env` tạo `.env` (đã có trong `.gitignore`), điền `domain` và token các app.
2. `node test-apis.cjs` gọi toàn bộ API **đọc** đủ biến; `node test-apis.cjs hrm` hoặc `--only hrm-2,hrm-5` để chạy một phần; `--list` để xem trước mà không gọi.
3. Mở tab **Test** của từng API trong portal để xem response.

4. `node fill-details.cjs` tự lấy ID thật từ các API list đã chạy OK, suy ra loại tài nguyên theo tên/endpoint, gọi các API chi tiết (detail/get-by-id) rồi lưu response vào portal. Chạy nhiều lượt cho các phụ thuộc chuỗi (pool → contact), chỉ đọc, bỏ qua inside/crm. ID dạng `{{biến}}` được lưu vào `.env` cho bền. Chạy sau `test-apis.cjs`.

API ghi (create/edit/remove/push/set...) không bao giờ chạy trừ khi ghi rõ `--allow-write <id>`. Chỉ gọi HTTPS tới đúng `domain` trong `.env` (thêm host khác bằng `ALLOWED_HOSTS=`), để token của hệ thống này không bị gửi sang hệ thống khác. Token được che `***` trong kết quả lưu ở `dist/test-results/` (không commit, chỉ server local phục vụ).

## MCP server (gọi API Base từ Claude)

`base-mcp.cjs` là một MCP server (JSON-RPC qua stdio, không cần cài thư viện) để Claude/Claude Code gọi thẳng API Base bằng token trong `.env`. Dùng chung lõi `base-core.cjs` với `test-apis.cjs` (dựng request, phân loại read/ghi, chặn host, che token, đổi `access_token` → `access_token_v2`).

Đăng ký trong Claude Code:

```powershell
claude mcp add base -- node D:/Workapp/bpm-api-explorer/base-mcp.cjs
```

Hoặc dùng sẵn `.mcp.json` ở thư mục project (mở Claude Code tại thư mục này). Đặt `API_ENV_FILE` nếu `.env` ở nơi khác.

Tools:

- `base_list_apps` — các bộ đã nạp (slug, số API đọc/ghi).
- `base_list_apis` — lọc API theo `app`/`query`/`kind`; trả `needs` (biến bắt buộc phải truyền).
- `base_get_api` — chi tiết 1 API: method, URL, field body/query cần truyền, ví dụ response.
- `base_call` — gọi thật, trả response (token che `***`). Truyền ID/tham số qua `vars` (ghi đè được cả theo tên field lẫn biến `{{...}}`).

An toàn: API ghi (create/edit/delete...) bị từ chối trừ khi `base_call` nhận `allow_write: true`; chỉ gọi host dưới `domain` trong `.env`; không bao giờ trả giá trị token.

## Source sync

Backend local trong `preview.cjs` cung cấp đồng bộ tài liệu. Mở nút **Source sync** trên header để chọn nguồn, Sync từng bộ hoặc Sync all, bật/tắt lịch 1/6/12/24 giờ. Server phải đang chạy. Các nguồn chưa từng thử được đưa vào lượt tự động tiếp theo; server kiểm tra lịch mỗi phút. Không có ứng dụng HRM/Asset nào bị gọi để sửa dữ liệu: chỉ đọc nguồn tài liệu.

- Rework: đọc navigation rồi đọc đầy đủ các doc/endpoint; giữ spec, parameters, request body, response và nội dung hướng dẫn. Cập nhật toàn bộ nguồn chỉ khi mọi trang đọc thành công. Project có thể thay bằng tài liệu nguồn khi đồng bộ hoàn tất; không thêm mục trùng.
- Postman: dùng Playwright đọc collection JSON do trang published documentation tải, hỗ trợ Postman v2 và published legacy collections, giữ thư mục và che token/password. Các nguồn dùng chung collection được đồng bộ một lần và hiển thị chung.
- BPM giữ nhập file, không được đồng bộ. Asset 3.0 từ DOCX và CRM 1.0 chưa có nguồn/adapter tương thích nên được ghi rõ trong danh sách file-only/not configured.
- Dữ liệu đồng bộ nằm trong `data/source-sync/`, tách khỏi các file seed ở `dist/`. Có trạng thái lần thử/lần thành công, thống kê thay đổi và backup trước cập nhật. Lỗi mạng hoặc JSON không đầy đủ giữ dữ liệu cũ.
- Các API backend `/api/sync/status`, `/api/sync/catalogs`, `/api/sync/run`, `/api/sync/settings` phục vụ portal local. Không đặt server này ra Internet mà chưa có xác thực.

Nếu cổng 4180 vẫn đang chạy server tĩnh cũ, dừng terminal cũ và chạy lại `node preview.cjs`. Có thể chạy song song:

```powershell
$env:PORT='4181'
node preview.cjs
```

Kiểm tra backend: `node --test sync-engine.test.cjs`. Đã kiểm tra UI Playwright với backend thật khi lỗi kết nối và với response giả lập để kiểm tra nhánh thành công. Chưa xác minh thành công với nguồn public trong môi trường hiện tại vì kết nối ra ngoài bị chặn.
