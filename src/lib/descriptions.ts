/** Mô tả ngắn từng bộ API cho trang danh mục (khoá = tên app, chữ thường). */
export const DESC: Record<string, string> = {
  bpm: "Quản lý quy trình nghiệp vụ — tạo & xử lý công việc theo workflow.",
  project: "Quản lý dự án và công việc của thành viên.",
  task: "Công việc, khối lượng (workload) và kết quả (output).",
  asset: "Quản lý tài sản, thiết bị: cấp phát, điều chuyển, thanh lý.",
  workflow: "Quy trình tự động theo các bước (job, stage).",
  request: "Đề xuất và phê duyệt yêu cầu nội bộ.",
  sales: "Bán hàng: deal, pipeline, liên hệ, phân khúc.",
  lead: "Khách hàng tiềm năng và phân phối lead.",
  prospect: "Tìm kiếm & tiếp cận khách hàng (chủ yếu chỉ đọc).",
  account: "Người dùng, phòng ban và cơ cấu tổ chức.",
  wework: "Quản lý công việc và dự án nhóm.",
  goal: "Mục tiêu & kết quả then chốt (OKR).",
  crm: "Khách hàng, cơ hội và giao dịch bán hàng.",
  hrm: "Hồ sơ và nghiệp vụ nhân sự.",
  checkin: "Chấm công, điểm danh.",
  schedule: "Xếp ca và lịch làm việc.",
  timeoff: "Đơn xin nghỉ phép.",
  overtime: "Đăng ký làm thêm giờ.",
  payroll: "Bảng lương.",
  expense: "Đề nghị chi và hoàn ứng chi phí.",
  finance: "Nghiệp vụ tài chính.",
  income: "Dòng tiền vào, doanh thu.",
  bankfeed: "Đối soát giao dịch ngân hàng.",
  meeting: "Lịch họp và phòng họp.",
  booking: "Đặt phòng / tài nguyên.",
  office: "Công văn, văn bản nội bộ.",
  eoffice: "Công văn, văn bản và quy trình văn phòng.",
  ehiring: "Tuyển dụng và quản lý ứng viên.",
  hiring: "Tuyển dụng: tin tuyển, ứng viên, phỏng vấn.",
  onboard: "Hội nhập nhân viên mới.",
  inside: "Truyền thông, tin tức nội bộ.",
  square: "Mạng xã hội nội bộ.",
  table: "Bảng dữ liệu tùy chỉnh.",
  service: "Yêu cầu dịch vụ / ticket nội bộ.",
  sign: "Ký và duyệt tài liệu điện tử.",
  timesheets: "Chấm công 3.0: check-in, nghỉ phép, tăng ca, lịch làm việc, bảng công.",
  "project (rework)": "Dự án & công việc trên nền tảng Rework 3.0 (project, task, workload).",
};

const keyOf = (name: string) => name.toLowerCase();
export const descOf = (name: string, fallback = "") =>
  DESC[keyOf(name)] || DESC[keyOf(name).replace(/-/g, "")] || fallback || `Bộ API ${name} của Base.`;

/**
 * Nhóm lĩnh vực cho trang chủ (khoá app = tên app, chữ thường — cùng khoá với DESC).
 * App mới chưa có trong danh sách sẽ rơi vào nhóm "Khác".
 */
export type CategoryKey = "hr" | "sales" | "work" | "finance" | "office" | "comms" | "other";
export const CATEGORIES: { key: CategoryKey; label: string; desc: string; apps: string[] }[] = [
  { key: "hr", label: "Nhân sự & Chấm công", desc: "Hồ sơ, tuyển dụng, chấm công, nghỉ phép, lương.", apps: ["account", "hrm", "hiring", "e-hiring", "onboard", "checkin", "timesheets", "schedule", "timeoff", "overtime", "payroll"] },
  { key: "sales", label: "Bán hàng & Khách hàng", desc: "Khách hàng, lead, cơ hội và giao dịch.", apps: ["crm", "sales", "lead", "prospect"] },
  { key: "work", label: "Công việc & Quy trình", desc: "Dự án, công việc, mục tiêu, quy trình và phê duyệt.", apps: ["task", "project", "project (rework)", "wework", "goal", "workflow", "bpm", "request"] },
  { key: "finance", label: "Tài chính", desc: "Thu chi, hoàn ứng, đối soát ngân hàng.", apps: ["finance", "expense", "income", "bankfeed"] },
  { key: "office", label: "Văn phòng & Tài sản", desc: "Tài sản, phòng họp, công văn, ký số, dịch vụ nội bộ.", apps: ["asset", "booking", "meeting", "office", "eoffice", "sign", "service", "table"] },
  { key: "comms", label: "Truyền thông nội bộ", desc: "Tin tức và mạng xã hội nội bộ.", apps: ["inside", "square"] },
];
export const categoryOf = (name: string): CategoryKey =>
  CATEGORIES.find((c) => c.apps.includes(keyOf(name)))?.key ?? "other";
