#!/usr/bin/env node
/**
 * Nhập tài liệu "API tích hợp HRIS phiên bản 1" (HRIS.docx, cập nhật 25/11/2026) thành data/apps/v3-hris.json
 * và cập nhật data/apps.json. Nội dung được chép thủ công từ file Word (không có Postman collection).
 * Sau khi chạy: npm run index && npm run verify && npm run build
 * Chạy: node tools/import-hris.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://apis.rework.dev/hris/v1";
const SOURCE = "HRIS.docx (API tích hợp HRIS phiên bản 1, cập nhật 25/11/2026)";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Bảng HTML 2 cột cho phần mô tả trường phản hồi. */
const table = (title, head, rows) =>
  `<h3>${esc(title)}</h3><table><thead><tr><th>${esc(head[0])}</th><th>${esc(head[1])}</th></tr></thead><tbody>` +
  rows.map(([a, b]) => `<tr><td><code>${esc(a)}</code></td><td>${esc(b)}</td></tr>`).join("") +
  `</tbody></table>`;
const para = (...ps) => ps.map((p) => `<p>${esc(p)}</p>`).join("");

const H_READ = [
  { key: "X-API-TOKEN", value: "{{api_token}}" },
  { key: "X-API-PASSWORD", value: "{{api_password}}", disabled: true },
];
const H_WRITE = [{ key: "Content-Type", value: "application/json" }, ...H_READ];
const PAGE = [
  { key: "page", type: "integer", value: "0", description: "Trang, bắt đầu từ 0. Mặc định 0." },
  { key: "per_page", type: "integer", value: "20", description: "Số dòng mỗi trang, 1–100. Mặc định 20." },
];

let n = 0;
const apis = [];
const base = { headers: [], query: [], params: [], bodyMode: "none", body: [], raw: "", responses: [], notes: [], steps: [] };

function guide(group, name, summary, html) {
  apis.push({ ...base, id: `hris-${++n}`, type: "guide", name, group: [group], method: "", url: "", kind: "other", summary, html });
}
function read(group, name, url, summary, { query = [], html = "", responses = [], notes = [] } = {}) {
  apis.push({
    ...base, id: `hris-${++n}`, type: "api", name, group: [group], method: "GET", url: BASE + url, kind: "read",
    summary, headers: H_READ, query, html, responses, notes,
  });
}
function write(group, name, url, kind, summary, { body = [], raw = "", html = "", responses = [], notes = [] } = {}) {
  apis.push({
    ...base, id: `hris-${++n}`, type: "api", name, group: [group], method: "POST", url: BASE + url, kind,
    summary, headers: H_WRITE, bodyMode: "json", body, raw, html, responses, notes,
  });
}
const getOrPost = { tone: "info", title: "Gọi bằng GET hoặc POST", text: "Endpoint đọc nhận query string khi gọi GET hoặc JSON body khi gọi POST (Content-Type: application/json). Nếu một trường có ở cả query và body, giá trị trong body được ưu tiên." };

// ── 0. Bắt đầu ───────────────────────────────────────────────────────────────
guide("0. Bắt đầu", "Địa chỉ gọi API và xác thực",
  "Base URL, cách gửi token, phạm vi dữ liệu của khóa API HRIS.",
  table("Địa chỉ gọi API", ["Môi trường", "Base URL"], [
    ["Qua cổng API", `${BASE} — địa chỉ theo cấu hình cổng Rework. Dùng URL cổng được cấp cho môi trường tích hợp của bạn.`],
    ["Backend local", "http://localhost:4814/extapi/v1 — khi chạy HRIS trực tiếp để phát triển."],
  ]) +
  para(
    "Các đường dẫn trong tài liệu được nối vào base URL, ví dụ /employee/list. Lấy token gắn với ứng dụng HRIS và đúng công ty từ quản trị viên. Nếu khóa được cấp kèm mật khẩu, thêm header X-API-PASSWORD.",
  ) +
  "<h3>Gửi thông tin xác thực</h3>" +
  para("Gửi giá trị token do quản trị viên cấp trong header X-API-TOKEN. Với POST JSON, hệ thống không đặt được header có thể gửi access_token và password trong body. Header được ưu tiên cho từng giá trị. Dùng HTTPS và giữ thông tin xác thực ở máy chủ tích hợp.") +
  "<h3>Phạm vi dữ liệu</h3>" +
  para("Khóa gắn với một ứng dụng và một công ty; HRIS xác định công ty từ khóa đã xác thực. Các endpoint dữ liệu áp dụng quyền hiện tại của người tạo khóa cùng scope. Khóa có thể được cấp một hoặc cả hai scope hris:read, hris:write. Nếu tài khoản tạo khóa bị vô hiệu hóa hoặc rời công ty, endpoint dữ liệu trả 403 actor_invalid.") +
  "<h3>Gọi dữ liệu đầu tiên</h3>" +
  para("Dùng key có hris:read để gọi /employee/list. Lấy employees[].id từ kết quả và truyền vào /employee/get?id=… để đọc chi tiết."),
);
guide("0. Bắt đầu", "Định dạng phản hồi và mã lỗi",
  "Envelope status, phân trang, kiểu dữ liệu và bảng mã lỗi chuẩn.",
  para(
    "Phản hồi thành công có status: 1 ở cấp ngoài; status bên trong từng bản ghi là trạng thái nghiệp vụ của bản ghi đó. Lỗi chuẩn có status: 0, error và có thể thêm message, errors hoặc thông tin hạn mức. Với lỗi hạ tầng, client cần xử lý cả phản hồi chỉ có mã HTTP hoặc message.",
  ) +
  "<h3>Phân trang và kiểu dữ liệu</h3>" +
  para(
    "page bắt đầu từ 0. per_page mặc định 20 (riêng /contract/list mặc định 50), giới hạn 1–100. Tăng page khi has_more: true và giữ nguyên bộ lọc. total là số dòng trong tập kết quả đã lọc.",
    "Trường thời gian dạng số dùng Unix giây. Giữ ID bản ghi dạng chuỗi và user_id dạng số. Ký hiệu ? trong bảng trường nghĩa là giá trị có thể null.",
  ) +
  table("Mã lỗi chuẩn", ["HTTP · error", "Cách đọc phản hồi"], [
    ["400 · id_required, user_id_required, invalid_metatype", "Thiếu ID bắt buộc hoặc sai nhóm chính sách."],
    ["400 · validation_failed", "Dữ liệu ghi không hợp lệ. Đọc từng trường trong errors."],
    ["400 · forbidden", "Yêu cầu bỏ workspace hiện tại mà không cung cấp workspace thay thế."],
    ["401 · unauthorized", "Kiểm tra token, mật khẩu nếu có, ứng dụng, hạn dùng, IP được cấp và trạng thái công ty."],
    ["403 · scope_required, actor_invalid, forbidden", "Kiểm tra scope, tài khoản tạo khóa và quyền tương ứng với bản ghi hoặc workspace."],
    ["404 · not_found, workspace_not_found", "Kiểm tra đường dẫn và ID. Chi tiết nhân viên có thể trả not_found khi bản ghi ngoài phạm vi xem."],
    ["409 · employee_exists", "Xung đột khi tạo hồ sơ. Đối chiếu nhân viên hiện có trước khi gửi lại."],
    ["429 · rate_limited", "Đợi theo Retry-After (giây) rồi gửi lại."],
    ["5xx · save_failed hoặc mã lỗi hạ tầng", "Lỗi máy chủ, lưu bản ghi hoặc xác định vùng dữ liệu. Đối soát kết quả trước khi gửi lại lệnh ghi."],
  ]),
);
guide("0. Bắt đầu", "Hạn mức gọi API",
  "200 yêu cầu / 10 phút mỗi khóa, 1.000 yêu cầu / giờ mỗi công ty.",
  para(
    "Hạn mức áp dụng theo khóa và theo công ty. Mặc định là 200 yêu cầu mỗi 10 phút cho một khóa và 1.000 yêu cầu mỗi giờ cho một công ty. Bộ đếm nằm trên từng tiến trình; ưu tiên thông tin hạn mức trong phản hồi của môi trường đang dùng.",
    "Khi nhận 429, phản hồi chuẩn có scope (key hoặc system) và retry_after. Headers kèm theo: Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset (Unix giây) và X-RateLimit-Scope.",
  ),
);

// ── Kết nối ──────────────────────────────────────────────────────────────────
read("1. Kết nối", "Kiểm tra kết nối", "/sysinfo",
  "Cần token hợp lệ; không yêu cầu scope hoặc kiểm tra người tạo key. Kết quả gồm status, app (luôn là hris), version (phiên bản ứng dụng) và time (Unix giây).",
  { notes: [getOrPost], responses: [{ status: "200", name: "OK", example: '{"status":1,"app":"hris","version":"0.1.0","time":1795564800}' }] });

// ── Danh bạ nhân viên ────────────────────────────────────────────────────────
const EMP_FIELDS = [
  ["id, employee_code, full_name", "Chuỗi. ID hồ sơ, mã nhân viên và họ tên."],
  ["user_id", "Số nguyên?. ID tài khoản người dùng liên kết."],
  ["office_id, employee_type_id", "Chuỗi?. ID văn phòng và loại nhân viên."],
  ["status, updated_at", "Số nguyên?. Trạng thái hồ sơ và thời điểm cập nhật."],
];
read("2. Danh bạ nhân viên", "Danh sách nhân viên (có bộ lọc)", "/employee/list",
  "Cần hris:read. Kết quả có thể gồm nhân viên đã nghỉ việc nếu quyền của người tạo khóa bao phủ họ. Phạm vi danh bạ xét quyền HRIS, workspace và giới hạn văn phòng áp dụng. Kết quả phân trang dưới khóa employees.",
  {
    notes: [getOrPost],
    query: [
      { key: "office_id", type: "text", description: "ID văn phòng." },
      { key: "job_profile_id", type: "text", description: "ID nhóm vị trí công việc." },
      { key: "position_id", type: "text", description: "ID vị trí." },
      { key: "employee_type_id", type: "text", description: "ID loại nhân viên." },
      { key: "q", type: "text", description: "Tìm theo họ tên, email hoặc mã nhân viên. So khớp chứa, không phân biệt hoa thường." },
      { key: "status", type: "integer", description: "Lọc chính xác theo trạng thái bản ghi nhân viên." },
      { key: "updated_from", type: "integer", description: "Unix giây. Cận dưới của updated_at (gồm giá trị tại cận)." },
      { key: "updated_to", type: "integer", description: "Unix giây. Cận trên của updated_at (gồm giá trị tại cận)." },
      ...PAGE,
    ],
    html: table("Trường trong employees[]", ["Trường", "Kiểu và ý nghĩa"], EMP_FIELDS),
    responses: [{
      status: "200", name: "OK", example: JSON.stringify({
        status: 1,
        employees: [{ id: "EMPLOYEE_ID", employee_code: "NV-104", full_name: "Nguyễn An", user_id: 1234, office_id: "OFFICE_ID", employee_type_id: null, status: 1, updated_at: 1795564800 }],
        page: 0, per_page: 20, total: 1, has_more: false,
      }, null, 2),
    }],
  });
read("2. Danh bạ nhân viên", "Danh sách nhân viên rút gọn", "/employee/list-basic",
  "Cần hris:read. Trả cùng cấu trúc phân trang dưới khóa employees; mỗi dòng gồm id, employee_code, full_name, user_id, office_id và status. Dùng /employee/list nếu cần bộ lọc nghiệp vụ hoặc đồng bộ theo thời điểm cập nhật.",
  { notes: [getOrPost], query: [...PAGE] });

// ── Chi tiết hồ sơ ───────────────────────────────────────────────────────────
read("3. Hồ sơ nhân viên", "Chi tiết hồ sơ nhân viên", "/employee/get",
  "Cần hris:read. Bắt buộc truyền id là ID hồ sơ từ employees[].id. Thiếu ID trả 400 id_required; hồ sơ ngoài phạm vi xem trả 404 not_found. Khóa employee chứa toàn bộ trường của /employee/list và các trường bổ sung bên dưới, tùy quyền xem của người tạo khóa.",
  {
    notes: [getOrPost, { tone: "info", title: "Ngoài phạm vi phản hồi", text: "Định danh pháp lý, tài khoản ngân hàng, lương, hồ sơ công tác và tệp đính kèm không có trong phản hồi này. Phần bị giới hạn quyền hoặc chưa có dữ liệu: trường object trả null, trường mảng trả []." }],
    query: [{ key: "id", type: "text", required: true, value: "{{employee_id}}", description: "ID hồ sơ nhân viên (employees[].id)." }],
    html: table("Trường bổ sung trong employee", ["Trường", "Kiểu và ý nghĩa"], [
      ["hire_date", "Số nguyên?. Ngày bắt đầu làm việc, lấy từ start_date."],
      ["birthday", "Chuỗi? dạng YYYY-MM-DD khi đủ thành phần. Có thể có tháng hoặc ngày 00 nếu chỉ lưu một phần ngày sinh."],
      ["gender", "Chuỗi?. Mã giới tính."],
      ["legal", "Object?. birth_place, nationality, ethnicity, marital_status. Cần quyền Legal View."],
      ["contact", "Object?. address_line1, address_line2, ward, district, city, country, alt_email, alt_phone. Cần quyền Profile View."],
      ["educations[]", "Mảng object. id, school, location, degree, major, from_year, to_year, is_highest (boolean). Cần Profile View."],
      ["works[]", "Mảng object. id, title, company, from_date, to_date. Cần Profile View."],
      ["relations[]", "Mảng object. id, name, relationship, phone, email, dob, job, address, is_dependant, is_emergency (boolean). Cần Profile View hoặc Legal View."],
    ]),
  });

// ── Hợp đồng ─────────────────────────────────────────────────────────────────
read("4. Hợp đồng lao động", "Danh sách hợp đồng", "/contract/list",
  "Cần hris:read. Áp dụng quyền xem hợp đồng theo bản ghi, chỉ gồm hợp đồng lao động. Kết quả phân trang dưới khóa contracts. contract_service_id tham chiếu types[].id của /contract/types. Mã trạng thái: 0 bản nháp, 1 đang xử lý, 2 đã ký (hợp đồng hết hạn vẫn có thể mang mã 2).",
  {
    notes: [getOrPost],
    query: [
      { key: "employee_id", type: "text", description: "ID hồ sơ nhân viên, khi lọc một người." },
      { key: "employee_ids", type: "text", description: "Các ID phân cách bằng dấu phẩy. Khi có giá trị, được ưu tiên trước employee_id." },
      { key: "service_id", type: "text", description: "ID loại hợp đồng. Nếu gửi cả service_id và contract_service_id, ưu tiên service_id." },
      { key: "contract_service_id", type: "text", description: "ID loại hợp đồng." },
      { key: "status", type: "integer", description: "Lọc chính xác theo mã trạng thái hợp đồng." },
      { key: "is_current", type: "integer", description: "1: hợp đồng hiện hành · 0: không hiện hành." },
      { key: "page", type: "integer", value: "0", description: "Trang, bắt đầu từ 0." },
      { key: "per_page", type: "integer", value: "50", description: "1–100. Mặc định 50." },
    ],
    html: table("Trường trong contracts[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id, code", "Chuỗi. ID và mã hợp đồng."],
      ["employee_id, contract_service_id", "Chuỗi?. ID nhân viên và ID loại hợp đồng."],
      ["office_id, position_id, job_profile_id", "Chuỗi?. Văn phòng, vị trí và nhóm vị trí công việc."],
      ["status", "Số nguyên?. Mã trạng thái hợp đồng."],
      ["is_current, is_probation", "Cờ số 0 hoặc 1. Hiện hành và thử việc."],
      ["start_date, end_date, signed_at, updated_at", "Unix giây?. Ngày bắt đầu, kết thúc, ký và thời điểm cập nhật."],
    ]),
  });
read("4. Hợp đồng lao động", "Danh mục loại hợp đồng", "/contract/types",
  "Cần hris:read. Không có tham số. Trả {status, types}; mỗi dòng có id, name, code (chuỗi) và status (số nguyên?). Danh mục gồm các loại hợp đồng lao động của công ty.",
  { notes: [getOrPost] });

// ── Nghỉ việc và nghỉ phép ───────────────────────────────────────────────────
read("5. Nghỉ việc và nghỉ phép", "Danh sách nghỉ việc", "/termination/list",
  "Cần hris:read và quyền xem các bản ghi nghỉ việc tương ứng. Kết quả phân trang dưới khóa terminations. Bản ghi có status: 1 được phân biệt đã kích hoạt hay còn lên lịch qua activated.",
  {
    notes: [getOrPost],
    query: [
      { key: "employee_id", type: "text", description: "Lọc theo nhân viên." },
      { key: "service_id", type: "text", description: "Lọc theo dịch vụ nghỉ việc." },
      { key: "activated", type: "integer", description: "1: đã kích hoạt · 0: chưa kích hoạt. Bỏ tham số để lấy cả hai." },
      ...PAGE,
    ],
    html: table("Trường trong terminations[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id", "Chuỗi. ID bản ghi."],
      ["employee_id, service_id, reason_id, office_id, position_id, job_profile_id", "Chuỗi?. ID nhân viên, dịch vụ, lý do và thông tin bố trí công việc."],
      ["status, metatype, activated", "Số nguyên?, chuỗi? và cờ số. Trạng thái, phân loại và cờ kích hoạt."],
      ["termination_date, updated_at", "Unix giây?. Ngày nghỉ việc và thời điểm cập nhật."],
    ]),
  });
read("5. Nghỉ việc và nghỉ phép", "Danh sách nghỉ phép", "/leave/list",
  "Cần hris:read và quyền xem các bản ghi nghỉ phép tương ứng. Kết quả phân trang dưới khóa leaves. Mã trạng thái: 0 chờ duyệt, 1 đã duyệt, 5 đang nghỉ, 10 đã quay lại, -1 đã hủy hoặc bị từ chối.",
  {
    notes: [getOrPost],
    query: [
      { key: "employee_id", type: "text", description: "Lọc theo nhân viên." },
      { key: "service_id", type: "text", description: "ID dịch vụ nghỉ phép." },
      { key: "activated", type: "integer", description: "1: đã kích hoạt · 0: chưa kích hoạt." },
      { key: "include_cancelled", type: "integer", description: "Gửi 1 qua query string (hoặc true qua JSON) để gồm bản ghi đã hủy hoặc bị từ chối." },
      ...PAGE,
    ],
    html: table("Trường trong leaves[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id, employee_id, service_id", "ID bản ghi (chuỗi), ID nhân viên và dịch vụ (chuỗi?)."],
      ["status, metatype", "Số nguyên? và chuỗi?. Trạng thái và phân loại."],
      ["start_date, expected_return_date, actual_return_date, updated_at", "Unix giây?. Ngày bắt đầu nghỉ, ngày quay lại dự kiến, thực tế và thời điểm cập nhật."],
      ["activated, paid, counts_toward_seniority", "Cờ số 0 hoặc 1. Đã kích hoạt, có hưởng lương, có tính thâm niên."],
    ]),
  });

// ── Chính sách và văn phòng ──────────────────────────────────────────────────
read("6. Chính sách và văn phòng", "Danh mục chính sách", "/policy/list",
  "Cần hris:read. Trả {status, policies} cho công ty, không phân trang. Mỗi dòng: id, name (chuỗi), metatype (chuỗi?, nhóm chính sách), status (số nguyên?).",
  { notes: [getOrPost], query: [{ key: "metatype", type: "text", description: "tax, insurance hoặc benefit. Giá trị khác trả 400 invalid_metatype." }] });
read("6. Chính sách và văn phòng", "Danh sách áp dụng chính sách", "/enrollment/list",
  "Cần hris:read. Với mỗi nhân viên, quyền xem dựa trên quyền Xem lương, Company View hoặc Legal View và giới hạn văn phòng. Kết quả phân trang dưới khóa enrollments.",
  {
    notes: [getOrPost],
    query: [
      { key: "employee_id", type: "text", description: "Lọc theo nhân viên." },
      { key: "policy_id", type: "text", description: "Lọc theo chính sách (policies[].id)." },
      ...PAGE,
    ],
    html: table("Trường trong enrollments[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id", "Chuỗi. ID bản ghi áp dụng chính sách."],
      ["employee_id, policy_id, metatype", "Chuỗi?. ID nhân viên, ID chính sách và nhóm chính sách."],
      ["applied_time, updated_at", "Unix giây?. Thời điểm áp dụng và cập nhật."],
      ["is_current, status", "Cờ số 0 hoặc 1 cho chính sách hiện hành; số nguyên? cho trạng thái."],
    ]),
  });
read("6. Chính sách và văn phòng", "Danh mục văn phòng", "/office/list",
  "Cần hris:read. Không có tham số. Trả {status, offices} cho công ty, không phân trang. Mỗi dòng có id, name, code (chuỗi) và status (số nguyên?). Dùng offices[].id để lọc theo office_id.",
  { notes: [getOrPost] });

// ── Tài liệu, công tác, đề xuất ──────────────────────────────────────────────
read("7. Tài liệu, công tác và đề xuất", "Hồ sơ tài liệu HR đã lưu", "/document/list",
  "Cần hris:read. Gồm hồ sơ do HR lưu có trạng thái bản ghi từ 0 trở lên. System Owner xem toàn bộ trong công ty; người dùng khác xem hồ sơ đứng tên mình hoặc trong phạm vi Document View. Kết quả phân trang dưới khóa documents. Nếu chưa có trạng thái duyệt riêng, hệ thống trả approved khi tác vụ đã hoàn tất, ngược lại là submitted.",
  {
    notes: [getOrPost],
    query: [{ key: "review_status", type: "text", description: "Trạng thái duyệt, ví dụ submitted hoặc approved." }, ...PAGE],
    html: table("Trường trong documents[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id, request_id, document_name", "ID hồ sơ (chuỗi), ID yêu cầu (chuỗi?) và tên tài liệu (chuỗi)."],
      ["user_id, review_status", "ID tài khoản đứng tên hồ sơ (số nguyên?) và trạng thái duyệt (chuỗi)."],
      ["submitted_at, created_at, updated_at", "Unix giây?. Thời điểm nộp, tạo và cập nhật."],
    ]),
  });
read("7. Tài liệu, công tác và đề xuất", "Biến động công tác đã kích hoạt", "/career/records",
  "Cần hris:read và quyền Career View; mỗi dòng còn được xét phạm vi quyền theo hồ sơ nhân viên. Kết quả phân trang dưới khóa records.",
  {
    notes: [getOrPost, { tone: "warning", title: "Đồng bộ khối lượng lớn", text: "Một yêu cầu quét tối đa 100.000 bản ghi ứng viên trước khi cắt trang. Lọc theo employee_id để thu hẹp tập dữ liệu." }],
    query: [
      { key: "employee_id", type: "text", description: "Lọc theo nhân viên." },
      { key: "metatype", type: "text", description: "Ví dụ career.promotion, career.raise, career.exchange, career.demotion." },
      ...PAGE,
    ],
    html: table("Trường trong records[]", ["Trường", "Kiểu và ý nghĩa"], [
      ["id, employee_id, service_id", "ID bản ghi (chuỗi), ID nhân viên và dịch vụ (chuỗi?)."],
      ["metatype, status, change_type", "Chuỗi?, số nguyên? và chuỗi?. Mã phân loại, trạng thái và loại thay đổi."],
      ["counter_code, from_position, to_position, summary", "Chuỗi. Mã bản ghi, tên vị trí cũ/mới và tóm tắt."],
      ["effective_date, approved_at, activated_at, updated_at", "Unix giây?. Thời điểm hiệu lực, phê duyệt, kích hoạt và cập nhật."],
    ]),
  });
read("7. Tài liệu, công tác và đề xuất", "Đề xuất thay đổi thông tin", "/change-request/list",
  "Cần hris:read. Kết quả dưới khóa change_requests gồm id (chuỗi), employee_id, service_id (chuỗi?), status (số nguyên?) và updated_at (Unix giây?). Mã trạng thái: 0 đã gửi, 1 đã duyệt, -1 bị từ chối, -2 đã hủy. System Owner, người gửi và người tạo đề xuất có quyền xem; người khác cần quyền vận hành dịch vụ và Profile View bao phủ hồ sơ.",
  {
    notes: [getOrPost],
    query: [
      { key: "employee_id", type: "text", description: "Lọc theo nhân viên." },
      { key: "service_id", type: "text", description: "Lọc theo dịch vụ." },
      { key: "status", type: "integer", description: "Lọc theo trạng thái." },
      ...PAGE,
    ],
  });

// ── Ghi hồ sơ ────────────────────────────────────────────────────────────────
const EMP_RESP = { status: "200", name: "OK", example: JSON.stringify({ status: 1, employee: { id: "EMPLOYEE_ID", employee_code: "NV-104", full_name: "Nguyễn An", user_id: 1234, office_id: "OFFICE_ID", employee_type_id: null, status: 1, updated_at: 1795564800 } }, null, 2) };
const LINKS = ["office_id", "position_id", "job_profile_id", "employee_type_id", "timesheet_id"];
write("8. Tạo và cập nhật hồ sơ", "Tạo hồ sơ nhân viên", "/employee/create", "create",
  "Cần hris:write. Người tạo khóa phải là System Owner hoặc có Account Admin trên workspace đích. Nếu gửi office_id, văn phòng phải nằm trong phạm vi được phép của người tạo khóa. Thành công trả {status: 1, employee: {...}} với cấu trúc như một dòng của /employee/list.",
  {
    notes: [
      { tone: "warning", title: "Không có idempotency", text: "Gửi mã nhân viên đã có sẽ lỗi kiểm tra dữ liệu; xung đột khi lưu có thể trả 409 employee_exists. Nếu kết nối đứt sau khi gửi, đối chiếu hồ sơ bằng mã nhân viên trước khi thử lại." },
      { tone: "info", title: "Dữ liệu bổ sung khi tạo", text: "Có thể gửi profile, onleave, data, config (object), form và files (mảng), onleave_status (số 0–99), is_terminated (cờ số), tùy cấu hình HRIS. Nếu HRIS khởi tạo hồ sơ công tác chính, có thể gửi effective_from (Unix giây), pay_frequency và — với quyền Xem lương — salary, basic_salary (đơn vị tiền nhỏ nhất), components (mảng)." },
    ],
    body: [
      { key: "user_id", type: "integer", required: true, value: "1234", description: "ID số của tài khoản người dùng đã có ở công ty." },
      { key: "code", type: "text", required: true, value: "NV-104", description: "Mã nhân viên do hệ thống tích hợp cung cấp, duy nhất trong công ty." },
      { key: "first_name", type: "text", required: true, value: "Nguyễn", description: "Tên theo cấu trúc họ tên của HRIS." },
      { key: "workspace_id", type: "text", value: "{{workspace_id}}", description: "ID workspace đích. Cần để HRIS xét quyền workspace của người tạo khóa thông thường." },
      { key: "last_name", type: "text", value: "An", description: "Tùy chọn." },
      { key: "title", type: "text", description: "Tùy chọn." },
      { key: "email", type: "text", description: "Tùy chọn." },
      { key: "phone", type: "text", description: "Tùy chọn." },
      { key: "gender", type: "text", description: "Tùy chọn. Mã giới tính." },
      { key: "currency", type: "text", description: "Tùy chọn. Bỏ trống thì lấy tiền tệ mặc định của công ty." },
      ...LINKS.map((k) => ({ key: k, type: "text", description: "Tùy chọn. ID bản ghi liên kết." })),
      { key: "dob_day", type: "integer", description: "Ngày sinh (ngày)." },
      { key: "dob_month", type: "integer", description: "Ngày sinh (tháng)." },
      { key: "dob_year", type: "integer", description: "Ngày sinh (năm)." },
      { key: "start_date", type: "integer", description: "Unix giây. Ngày bắt đầu." },
      { key: "official_start_date", type: "integer", description: "Unix giây. Ngày chính thức." },
      { key: "metatype", type: "text", description: "normal hoặc virtual." },
      { key: "is_probation", type: "integer", description: "Cờ thử việc 0 / 1." },
      { key: "creator", type: "text", description: "Tùy chọn (hoặc as_user). ID, email hoặc tên người dùng của đúng người tạo khóa. Bỏ qua thì API tự dùng người tạo khóa." },
    ],
    raw: JSON.stringify({ user_id: 1234, code: "NV-104", first_name: "Nguyễn", last_name: "An", workspace_id: "WORKSPACE_ID" }, null, 2),
    responses: [EMP_RESP],
  });
write("8. Tạo và cập nhật hồ sơ", "Cập nhật hồ sơ nhân viên", "/employee/edit", "update",
  "Cần hris:write và quyền xem, sửa hồ sơ tương ứng. Ngoài System Owner, sửa hồ sơ cơ bản cần Profile Admin hoặc Account Admin với phạm vi phù hợp; chuyển workspace cần quyền tạo nhân viên tại workspace đích. Gửi id và các trường cần đổi; trường ngoài danh sách bị bỏ qua. Thành công trả {status: 1, employee: {...}}.",
  {
    notes: [{ tone: "info", title: "Chuyển workspace", text: "Gửi workspace_id đích hợp lệ. Workspace không tồn tại trả 404 workspace_not_found; cố xóa workspace hiện tại có thể trả 400 forbidden; thiếu quyền sửa bản ghi hoặc quyền tại workspace đích trả 403 forbidden. Cần xác nhận trường thuộc phần chi tiết thì đọc lại bằng /employee/get." }],
    body: [
      { key: "id", type: "text", required: true, value: "{{employee_id}}", description: "ID hồ sơ nhân viên." },
      ...["code", "first_name", "last_name", "title", "email", "phone", "currency"].map((k) => ({ key: k, type: "text", description: "Trường hồ sơ cơ bản." })),
      ...LINKS.map((k) => ({ key: k, type: "text", description: "ID hoặc null để xóa liên kết. Văn phòng mới phải nằm trong phạm vi được phép." })),
      { key: "start_date", type: "integer", description: "Unix giây." },
      { key: "official_start_date", type: "integer", description: "Unix giây." },
      { key: "metatype", type: "text", description: "normal hoặc virtual." },
      { key: "is_probation", type: "integer", description: "Cờ 0 / 1." },
      { key: "gender", type: "text", description: "Cần Profile Admin hoặc System Owner." },
      { key: "dob_day / dob_month / dob_year", type: "integer", description: "Các thành phần ngày sinh. Cần Profile Admin hoặc System Owner." },
      { key: "profile", type: "object", description: "Object hồ sơ, thay thế khi được gửi. Cần Profile Admin hoặc System Owner." },
      { key: "data", type: "object", description: "Object hồ sơ, thay thế khi được gửi. Cần Profile Admin hoặc System Owner." },
      { key: "workspace_id", type: "text", description: "ID workspace đích, khi cần chuyển workspace." },
      { key: "creator", type: "text", description: "Tùy chọn (hoặc as_user). ID, email hoặc tên người dùng của đúng người tạo khóa." },
    ],
    raw: JSON.stringify({ id: "EMPLOYEE_ID", title: "Chuyên viên vận hành" }, null, 2),
    responses: [EMP_RESP],
  });

// ── Ghi file ─────────────────────────────────────────────────────────────────
const app = {
  version: "3.0", slug: "hris", name: "HRIS",
  description: "API tích hợp HRIS v1 · danh bạ, hợp đồng, nghỉ việc, nghỉ phép, chính sách, tạo/sửa hồ sơ.",
  source: SOURCE,
  guide: [
    `Base URL: ${BASE} (URL cổng Rework được cấp cho môi trường tích hợp; local: http://localhost:4814/extapi/v1).`,
    "Xác thực: header X-API-TOKEN (thêm X-API-PASSWORD nếu khóa có mật khẩu). POST JSON có thể gửi access_token/password trong body; header được ưu tiên.",
    "Scope: hris:read cho các endpoint đọc, hris:write cho /employee/create và /employee/edit. Khóa gắn với một ứng dụng và một công ty; dữ liệu áp dụng quyền của người tạo khóa.",
    "Endpoint đọc nhận GET (query) hoặc POST (JSON); trùng trường thì body được ưu tiên. Hai endpoint ghi nhận JSON body.",
    "Thành công: status 1. Lỗi: status 0 + error. Phân trang: page từ 0, per_page 1–100 (mặc định 20, /contract/list 50), tăng page khi has_more.",
    "Hạn mức mặc định: 200 yêu cầu / 10 phút mỗi khóa, 1.000 yêu cầu / giờ mỗi công ty; 429 kèm Retry-After.",
  ].join("\n"),
  apis,
};
fs.writeFileSync(path.join(ROOT, "data", "apps", "v3-hris.json"), JSON.stringify(app, null, 1));

const metaPath = path.join(ROOT, "data", "apps.json");
const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
const real = apis.filter((a) => a.type !== "guide");
const kinds = {};
for (const a of real) kinds[a.kind] = (kinds[a.kind] || 0) + 1;
const entry = {
  version: "3.0", slug: "hris", name: "HRIS", description: app.description, source: SOURCE,
  count: real.length, guides: apis.length - real.length, groups: new Set(apis.map((a) => a.group[0])).size, kinds,
};
meta.apps = meta.apps.filter((a) => !(a.version === "3.0" && a.slug === "hris"));
// Chèn theo tên app, giữ nguyên thứ tự các mục khác.
const at = meta.apps.findIndex((a) => a.name.localeCompare(entry.name) > 0);
meta.apps.splice(at < 0 ? meta.apps.length : at, 0, entry);
fs.writeFileSync(metaPath, JSON.stringify(meta, null, 1) + "\n");
console.log(`HRIS: ${real.length} API + ${entry.guides} hướng dẫn → data/apps/v3-hris.json`);
