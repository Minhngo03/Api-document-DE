import type { Version } from "./schema";
import { norm, tokensOf } from "./search";

/**
 * Nội dung module Demo tích hợp. Thêm demo mới: thêm một phần tử vào DEMOS, đặt video ở public/demo/<slug>/.
 * Chữ đậm trong mô tả viết bằng **...** (component demo/Rich hiển thị).
 */
export type DemoTile = { title: string; text: string };
/**
 * App trong một luồng tích hợp.
 * - Có `base`: app nội bộ Base (lọc theo phiên bản).
 * - `miniapp: true`: miniapp dựng riêng cho khách (không phải hệ thống ngoài, không phụ thuộc phiên bản).
 * - Không có cả hai: hệ thống ngoài (Google Drive, KiotViet…).
 */
export type DemoApp = { name: string; base?: Version; miniapp?: true };
/** Nhóm nghiệp vụ để chia demo trên trang /demo/. */
export const DEMO_DOMAINS = [
  { key: "finance", label: "Kế toán & Tài chính", desc: "Chứng từ, thanh toán, đối soát, lưu trữ hồ sơ." },
  { key: "hr", label: "Nhân sự", desc: "Tuyển dụng, chấm công, nghỉ phép, tính lương." },
  { key: "sales", label: "Bán hàng & CRM", desc: "Khách hàng, cơ hội, đơn hàng, kênh bán." },
  { key: "qa", label: "Kiểm tra chất lượng", desc: "Ghi nhận lỗi, giải trình, đánh giá và chốt xử lý vi phạm." },
  { key: "ops", label: "Quản lý tồn kho", desc: "Vật tư, định mức, xuất nhập kho, điều phối giữa các chi nhánh." },
  { key: "backup", label: "Sao lưu & lưu trữ", desc: "Sao lưu, tra cứu phiên bản và đồng bộ tài liệu." },
  { key: "procurement", label: "Mua sắm & đấu thầu", desc: "Công bố gói thầu và tiếp nhận hồ sơ nhà cung cấp." },
  { key: "production", label: "Quản lý sản xuất", desc: "Kế hoạch, phiếu sản xuất, sản lượng và công lao động." },
] as const;
export type DemoDomain = (typeof DEMO_DOMAINS)[number]["key"];

export type DemoSlide = { title: string; desc: string; video: string; notes: string[] };
export type Demo = {
  slug: string;
  title: string;
  /** Phần nhấn màu của tiêu đề (dòng thứ hai). */
  accent: string;
  summary: string;
  /** Nghiệp vụ (nhóm hiển thị trên trang /demo/). */
  domain: DemoDomain;
  /** Phần mềm nguồn (nơi dữ liệu bắt đầu). Tên app Base phải trùng tên trong danh mục API (data/apps.json). */
  source: DemoApp;
  /** Các app đích được tích hợp cùng. */
  targets: DemoApp[];
  /** Nhãn mô tả, chỉ hiển thị. */
  tags: string[];
  /** Giải pháp: luồng xử lý chính. */
  steps: DemoTile[];
  benefitsTitle: string;
  benefitsSummary: string;
  benefits: DemoTile[];
  /** Slide hướng dẫn: thao tác thực tế, mỗi slide một video. */
  slides: DemoSlide[];
  slideHint?: string;
  /** Link bản demo trình chiếu (hiện ở header và trang chi tiết). */
  link?: string;
};

const DOCS = "**UNC, báo giá, hợp đồng, hoá đơn** trong **quy trình thanh toán**";

export const DEMOS: Demo[] = [
  {
    slug: "sao-luu-du-lieu-base",
    title: "Sao lưu và tra cứu hồ sơ Base",
    accent: "kèm đồng bộ tài liệu lên đám mây",
    summary: "Tra cứu job và request theo quy trình, xem lại các phiên bản đã sao lưu và đồng bộ tài liệu lên OneDrive.",
    domain: "backup",
    source: { name: "Base" },
    targets: [{ name: "OneDrive" }],
    tags: ["Sao lưu", "Tra cứu hồ sơ", "OneDrive"],
    steps: [
      { title: "Sao lưu theo phiên bản", text: "Lưu hồ sơ theo từng đợt để có thể tìm và đối chiếu dữ liệu theo ngày hoặc giai đoạn." },
      { title: "Tra cứu hồ sơ theo quy trình", text: "Mở một phiếu để xem trường tùy chỉnh, bảng, tài liệu, bình luận và lịch sử xử lý." },
      { title: "Đồng bộ tài liệu", text: "Đăng nhập Microsoft, chọn thư mục đích và phạm vi chia sẻ trước khi đồng bộ lên OneDrive." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Kho sao lưu giúp tra cứu hồ sơ, còn OneDrive lưu tài liệu đã đồng bộ theo quyền chia sẻ đã chọn.",
    benefits: [
      { title: "Tra cứu tập trung", text: "Xem dữ liệu và tài liệu của một phiếu trên cùng một trang." },
      { title: "Theo dõi phiên bản", text: "Mở bản sao lưu tại một thời điểm để đối chiếu khi cần." },
      { title: "Kiểm soát chia sẻ", text: "Chọn phạm vi chia sẻ và quyền xem hoặc sửa khi đồng bộ." },
    ],
    slides: [
      { title: "Tra cứu hồ sơ và phiên bản", desc: "Mở một quy trình, xem chi tiết phiếu và chuyển giữa các bản sao lưu.", video: "/demo/sao-luu-du-lieu-base/tra-cuu.mp4", notes: [] },
      { title: "Kết nối và đồng bộ OneDrive", desc: "Chọn kho tài liệu, thư mục đích và quyền chia sẻ trước khi đồng bộ.", video: "/demo/sao-luu-du-lieu-base/dong-bo.mp4", notes: [] },
    ],
    link: "https://demo-backup-du-lieu-base.vercel.app/",
  },
  {
    slug: "cong-dau-thau",
    title: "Cổng thông tin đấu thầu",
    accent: "",
    summary: "Web app công bố các gói thầu và hỗ trợ nhà cung cấp gửi hồ sơ qua một quy trình thống nhất.",
    domain: "procurement",
    source: { name: "Cổng đấu thầu", miniapp: true },
    targets: [],
    tags: ["Đấu thầu", "Mua sắm", "Nhà cung cấp"],
    steps: [
      { title: "Tra cứu gói thầu", text: "Nhà cung cấp xem danh sách và thông tin các gói thầu đang tiếp nhận hồ sơ." },
      { title: "Đăng ký và nộp hồ sơ", text: "Nhà cung cấp đăng ký tài khoản và gửi hồ sơ theo quy trình trên cổng." },
      { title: "Rà soát và theo dõi", text: "Bộ phận phụ trách kiểm tra hồ sơ và theo dõi hoạt động đấu thầu trên giao diện quản trị." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Thông tin gói thầu và hồ sơ nhà cung cấp được quản lý trên cùng một cổng.",
    benefits: [
      { title: "Công bố tập trung", text: "Nhà cung cấp có một nơi để tra cứu thông tin gói thầu." },
      { title: "Thống nhất quy trình", text: "Đăng ký, tiếp nhận và kiểm tra hồ sơ theo quy trình trên cổng." },
    ],
    slides: [
      { title: "Tra cứu và lọc gói thầu", desc: "Mở danh sách gói thầu công khai và lọc theo lĩnh vực.", video: "/demo/cong-dau-thau/tra-cuu-goi-thau.mp4", notes: ["Mở mục **Gói thầu** từ trang chủ.", "Chọn một lĩnh vực để thu hẹp danh sách."] },
      { title: "Mở biểu mẫu đăng ký nhà thầu", desc: "Xem nơi nhà cung cấp bắt đầu đăng ký và các thông tin cần chuẩn bị.", video: "/demo/cong-dau-thau/dang-ky-nha-thau.mp4", notes: ["Chọn **Đăng ký nhà thầu**.", "Kiểm tra biểu mẫu trước khi gửi thông tin thực tế."] },
    ],
    slideHint: "Khung đỏ đánh dấu vùng cần chú ý. Video minh họa và không gửi hồ sơ.",
    link: "https://anova-procurement.vercel.app/",
  },
  {
    slug: "quan-ly-san-xuat",
    title: "Quản lý phiếu sản xuất và công lao động",
    accent: "",
    summary: "Web app theo dõi kế hoạch, phiếu sản xuất thực tế, sản lượng và công của từng người lao động.",
    domain: "production",
    source: { name: "Quản lý sản xuất", miniapp: true },
    targets: [],
    tags: ["Sản xuất", "Sản lượng", "Công lao động"],
    steps: [
      { title: "Lập kế hoạch và giao phiếu", text: "Tách kế hoạch tổng thành các phiếu sản xuất theo nhóm thực hiện." },
      { title: "Ghi nhận thực tế", text: "Theo dõi sản lượng theo mặt hàng, dữ liệu cân, lượt tham gia và lỗi QC." },
      { title: "Xác nhận công và sản lượng", text: "Người lao động kiểm tra công và sản lượng được phân bổ theo ngày." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Các nhóm theo dõi tiến độ sản xuất và đối chiếu số liệu thực tế theo từng phiếu.",
    benefits: [
      { title: "Theo dõi đến từng mặt hàng", text: "Xem trạng thái phiếu và tiến độ từng dòng sản phẩm." },
      { title: "Đối chiếu dữ liệu sản lượng", text: "Theo dõi giao dịch cân, phần sản lượng được phân bổ và các lỗi QC." },
    ],
    slides: [
      { title: "Xem phiếu sản xuất và sản lượng", desc: "Mở danh sách phiếu rồi xem các mặt hàng của một phiếu.", video: "/demo/quan-ly-san-xuat/xem-phieu-san-xuat.mp4", notes: ["Xem trạng thái phiếu trong danh sách.", "Mở chi tiết để đối chiếu sản lượng theo từng mặt hàng."] },
      { title: "Đối chiếu dữ liệu cân và công lao động", desc: "Xem các giao dịch cân trước khi chuyển sang màn kiểm tra công và sản lượng.", video: "/demo/quan-ly-san-xuat/doi-soat-cong.mp4", notes: ["Mở **Nguồn dữ liệu cân** để xem dữ liệu phân bổ.", "Mở **Công người lao động** để đối chiếu công và sản lượng."] },
    ],
    slideHint: "Khung đỏ đánh dấu màn hình và thao tác cần chú ý.",
    link: "https://long-uyen-mocha.vercel.app/",
  },
  {
    slug: "chon-mat-hang-table-workflow",
    title: "Chọn mặt hàng và tự động tính toán trong đơn hàng",
    accent: "qua tích hợp Base Table và Base Workflow",
    summary: "Người dùng chọn mã hàng và nhập số lượng trên Base Workflow. Hệ thống lấy dữ liệu mặt hàng từ Base Table để điền và tính toán ngay trong bảng tùy chỉnh của đơn hàng.",
    domain: "sales",
    source: { name: "Workflow", base: "1.0" },
    targets: [{ name: "Table", base: "1.0" }],
    tags: ["Đơn hàng", "Danh mục mặt hàng", "Tự động tính toán"],
    steps: [
      { title: "Tạo đơn hàng", text: "Người dùng tạo đơn hàng trong quy trình trên Base Workflow." },
      { title: "Chọn mặt hàng và nhập số lượng", text: "Trong bảng tùy chỉnh của đơn hàng, người dùng chọn mặt hàng hoặc mã hàng rồi điền số lượng cho từng dòng." },
      { title: "Tự điền và tính toán", text: "Đoạn mã tra cứu dữ liệu mặt hàng trên Base Table, tự điền thông tin liên quan và ghi kết quả tính toán vào bảng tùy chỉnh." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Base Table cung cấp dữ liệu mặt hàng, còn Base Workflow là nơi người dùng lập đơn và xem kết quả tính toán.",
    benefits: [
      { title: "Dùng chung danh mục mặt hàng", text: "Thông tin trên các dòng đơn hàng được tra cứu theo mã hàng từ Base Table, giúp thống nhất dữ liệu giữa các đơn." },
      { title: "Giảm thao tác nhập liệu", text: "Người lập đơn chọn mặt hàng và nhập số lượng. Hệ thống điền các thông tin còn lại từ danh mục." },
      { title: "Tính toán ngay trên đơn hàng", text: "Kết quả được ghi vào bảng tùy chỉnh, giúp người lập đơn kiểm tra ngay và giảm lỗi tính tay." },
    ],
    slides: [
      { title: "Tích hợp Base Table và Base Workflow", desc: "Video đầy đủ về thao tác tạo đơn, chọn mặt hàng và kiểm tra dữ liệu được tự động điền và tính toán.", video: "/demo/chon-mat-hang-table-workflow/huong-dan.mp4", notes: [] },
    ],
  },
  {
    slug: "kiem-tra-ngan-sach-service-table",
    title: "Kiểm tra ngân sách đề xuất chi phí",
    accent: "qua tích hợp Base Service và Base Table",
    summary: "Tự động đọc danh mục chi phí trên phiếu, gom theo mã và tên chi phí, đánh giá ngân sách và cập nhật lũy kế khi phiếu chuyển bước hoặc bị từ chối.",
    domain: "finance",
    source: { name: "Service", base: "1.0" },
    targets: [{ name: "Table", base: "1.0" }],
    tags: ["Ngân sách", "Đề xuất chi phí", "Duyệt phiếu"],
    steps: [
      { title: "Tạo phiếu đề xuất", text: "Người dùng tạo phiếu và điền các dòng chi phí vào trường tùy chỉnh **02. Danh mục chi phí đề xuất**." },
      { title: "Hoàn thành bước Tạo đề xuất", text: "Người dùng hoàn thành bước **Tạo đề xuất** để hệ thống đọc các dòng trong bảng chi phí tùy chỉnh và bắt đầu kiểm tra." },
      { title: "Gom chi phí và đánh giá ngân sách", text: "Bảng tổng hợp gom theo **mã chi phí + tên chi phí**, tính tổng tiền đề xuất trong tháng theo thời điểm tạo phiếu và trả về **Vượt ngân sách** hoặc **Trong ngân sách**." },
      { title: "Điều hướng phiếu theo kết quả", text: "Phiếu **Vượt ngân sách** quay về bước **Tạo đề xuất** để điều chỉnh. Phiếu **Trong ngân sách** chuyển đến bước **Kiểm tra**." },
      { title: "Chuyển duyệt và cập nhật lũy kế", text: "Tại bước **Kiểm tra**, hệ thống tự chuyển phiếu đến bước duyệt tiếp theo. Base Table cập nhật giá trị ở cột **TĂNG** và trừ ngân sách theo lũy kế cho tháng hiện tại và các tháng sau, theo **mã chi phí + tên chi phí + phòng ban**." },
      { title: "Hoàn trả ngân sách khi từ chối", text: "Khi người duyệt từ chối, đề xuất bị hủy. Hệ thống hoàn trả phần ngân sách đã giảm theo từng mã chi phí, tên chi phí và phòng ban, đồng thời ghi vào cột **TĂNG** trên Base Table để cân bằng lại." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Base Service quản lý luồng phiếu, còn Base Table tổng hợp chi phí và theo dõi ngân sách lũy kế theo phòng ban.",
    benefits: [
      { title: "Giảm tổng hợp thủ công", text: "Hệ thống đọc trực tiếp các dòng chi phí trên phiếu và gom theo mã, tên chi phí để so với ngân sách tháng." },
      { title: "Phát hiện vượt ngân sách trước khi duyệt", text: "Phiếu vượt ngân sách tự quay về người lập để điều chỉnh. Phiếu trong ngân sách tiếp tục sang bước kiểm tra." },
      { title: "Theo dõi số dư theo phòng ban", text: "Số dư lũy kế được điều chỉnh theo từng khoản mục cho tháng hiện tại và các tháng sau khi phiếu đi tiếp." },
      { title: "Hoàn trả ngân sách khi hủy phiếu", text: "Khi phiếu bị từ chối, khoản đã trừ được hoàn lại đúng mã chi phí, tên chi phí và phòng ban." },
    ],
    slides: [
      { title: "Tích hợp Base Service với Base Table", desc: "Video đầy đủ về quy trình kiểm tra và cập nhật ngân sách đề xuất chi phí.", video: "/demo/kiem-tra-ngan-sach-service-table/huong-dan.mp4", notes: [] },
    ],
  },
  {
    slug: "cham-diem-nhan-su-crm",
    title: "Quản lý chấm điểm nhân sự",
    accent: "và cập nhật hệ số lead trên CRM",
    summary: "Quản lý chấm điểm theo tuần trên Google Sheets, sau đó cập nhật trọng số và nhóm nhận lead của nhân sự trên CRM.",
    domain: "sales",
    source: { name: "Google Sheets" },
    targets: [{ name: "CRM", base: "1.0" }],
    tags: ["Chấm điểm nhân sự", "Hệ số lead", "Phân nhóm nhận lead"],
    steps: [
      { title: "Cập nhật danh sách theo tuần", text: "Quản lý cập nhật danh sách nhân sự được chấm điểm trong tuần trên Google Sheets." },
      { title: "Cập nhật công thức tính điểm", text: "Quản lý cập nhật công thức mới trên Google Sheets để tính điểm và trọng số." },
      { title: "Cập nhật hệ số lead", text: "Khi đã có điểm và trọng số, quản lý bấm nút cập nhật hệ số lead trên Google Sheets." },
      { title: "Phân nhóm trên CRM", text: "CRM cập nhật trọng số của nhân sự được chấm điểm và xếp họ vào các nhóm nhận lead theo quy tắc đã định nghĩa trên CRM." },
    ],
    benefitsTitle: "Vai trò và lợi ích của giải pháp",
    benefitsSummary: "Quản lý chủ động chấm điểm trên Google Sheets và dùng kết quả để cập nhật cách phân lead trên CRM.",
    benefits: [
      { title: "Quản lý chủ động chốt danh sách", text: "Quản lý xác định nhân sự được chấm điểm theo từng tuần và chọn thời điểm cập nhật kết quả lên CRM." },
      { title: "Google Sheets tính điểm và trọng số", text: "Quản lý có thể điều chỉnh công thức trên bảng tính khi tiêu chí đánh giá thay đổi." },
      { title: "Giảm nhập lại hệ số lead", text: "Nút cập nhật chuyển trọng số đã tính sang CRM, giúp giảm thao tác nhập tay cho từng nhân sự." },
      { title: "CRM phân nhóm theo quy tắc", text: "CRM dùng trọng số mới và quy tắc đã định nghĩa để xếp nhân sự vào nhóm nhận lead tương ứng." },
    ],
    slides: [
      { title: "Tích hợp Google Sheets với CRM", desc: "Video hướng dẫn toàn bộ quy trình chấm điểm và cập nhật hệ số lead.", video: "/demo/cham-diem-nhan-su-crm/huong-dan.mp4", notes: [] },
    ],
  },
  {
    slug: "unc",
    title: "Luồng tách phiếu UNC",
    accent: "và tải bộ hồ sơ chứng từ trên nhiều phiếu",
    summary: "Demo trực tiếp trên giao diện quy trình: xem chứng từ, thao tác trên phiếu và kiểm tra các file tải xuống.",
    domain: "finance",
    source: { name: "BPM", base: "3.0" },
    targets: [{ name: "Google Drive" }],
    tags: ["BPM", "AI trích xuất", "Google Drive", "Kế toán"],
    steps: [
      { title: "Tiếp nhận file UNC", text: "Mở và kiểm tra file chứng từ đính kèm trên phiếu." },
      { title: "Tách phiếu UNC tự động", text: "AI đọc file, tách từng UNC và trích xuất thông tin tương ứng." },
      { title: "Tải hàng loạt bộ hồ sơ chứng từ", text: `Chọn nhiều phiếu và tải lên Google Drive các file cần thiết ở nhiều trường khác nhau: ${DOCS}.` },
    ],
    benefitsTitle: "Nhanh hơn, chính xác hơn và dễ quản lý hơn",
    benefitsSummary: "Tự động hóa khâu xử lý UNC, từ tách chứng từ đến lưu trữ, để đội kế toán tập trung vào kiểm soát thay vì thao tác thủ công.",
    benefits: [
      { title: "Tiết kiệm thời gian", text: "Không còn tách từng UNC thủ công: AI xử lý cả file chứng từ tổng hợp trong một lượt." },
      { title: "Giảm sai sót", text: "Thông tin trên từng UNC được trích xuất tự động, hạn chế lỗi nhập liệu và nhầm chứng từ." },
      { title: "Tải hàng loạt", text: `Chọn nhiều phiếu và tải cả bộ hồ sơ chứng từ (${DOCS}) chỉ với một thao tác, không phải mở từng phiếu.` },
      { title: "Lưu trữ tập trung", text: "Toàn bộ hồ sơ chứng từ từ nhiều phiếu được gom về Google Drive theo thư mục, dễ tìm kiếm và chia sẻ." },
      { title: "Dễ đối soát", text: "Mỗi UNC gắn với phiếu tương ứng, thuận tiện khi kiểm tra, đối chiếu và kiểm toán." },
      { title: "Ngay trên quy trình", text: "Xem, xử lý và tải chứng từ trực tiếp trên giao diện Base, không cần chuyển công cụ." },
    ],
    slides: [
      {
        title: "Xem chứng từ và tạo phiếu UNC",
        desc: "Mở file UNC tổng hợp ngay trên quy trình, AI tách thành từng phiếu UNC con kèm thông tin trích xuất.",
        video: "/demo/unc/step1.mp4",
        notes: ["Mở file UNC tổng hợp đính kèm trên phiếu.", "Submit để tạo các phiếu UNC con.", "Mở từng phiếu, kiểm tra link và thông tin AI trích xuất."],
      },
      {
        title: "Chọn nhiều phiếu và tải hàng loạt hồ sơ chứng từ",
        desc: `Không chỉ UNC: chọn nhiều phiếu, chọn các trường chứa file cần tải (${DOCS}) và đưa cả bộ hồ sơ lên Google Drive trong một lượt.`,
        video: "/demo/unc/step2.mp4",
        notes: ["Bấm “Chọn nhiều” trên danh sách phiếu.", "Tick các phiếu cần tải.", `Chọn lưu vào Google Drive và chọn trường chứa file cần tải: ${DOCS}.`, "Bấm “Đưa lên Google Drive”."],
      },
      {
        title: "Kiểm tra kết quả tải xuống",
        desc: "Mở thư mục kết quả và kiểm tra các chứng từ thực tế.",
        video: "/demo/unc/step3.mp4",
        notes: ["Xem danh sách file sau khi tải.", "Mở chứng từ để kiểm tra nội dung.", "Đối chiếu các file PDF hiển thị."],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác cần chú ý.",
    link: "https://demo-unc-vercel.vercel.app/",
  },
  {
    slug: "su-kien",
    title: "Quản lý luồng vận hành tổ chức sự kiện",
    accent: "từ thông tin sự kiện đến giao việc, vật tư và xuất kho",
    summary: "Thông tin sự kiện triển khai trên Base Service tự tạo việc trên WeWork theo template của từng kiểu sự kiện (định nghĩa trên Base Table), bóc tách danh sách vật tư theo masterdata Kho vật tư để trưởng bộ phận xác nhận, rồi tự đẩy vật tư sang quy trình xuất kho, điều phối hoặc mua hàng.",
    domain: "ops",
    source: { name: "Service", base: "1.0" },
    targets: [{ name: "Table", base: "1.0" }, { name: "Wework", base: "1.0" }, { name: "Google Sheets" }],
    tags: ["Base Service", "Base Table", "WeWork", "Sự kiện", "Kho vật tư", "Xuất kho", "Mua hàng"],
    steps: [
      { title: "Tự tạo việc theo kiểu sự kiện", text: "Khi thông tin sự kiện được triển khai trên **Base Service**, hệ thống tự tạo task trên **WeWork** theo template của kiểu sự kiện đã định nghĩa trên **Base Table**." },
      { title: "Bóc tách vật tư, trưởng bộ phận xác nhận", text: "Từ thông tin sự kiện, hệ thống bóc tách danh sách vật tư cần dùng theo **masterdata Kho vật tư** và chuyển cho từng **trưởng bộ phận** xác nhận vật tư của bộ phận mình." },
      { title: "Đủ thì xuất kho, thiếu thì điều phối hoặc mua hàng", text: "Vật tư **đủ** được đẩy sang quy trình xuất kho và tạo phiếu xuất kho. Vật tư **còn thiếu** được đẩy sang **quy trình điều phối** hoặc **quy trình mua hàng**, tuỳ nhu cầu của trưởng bộ phận." },
    ],
    benefitsTitle: "Một lần nhập, mọi bộ phận cùng chạy",
    benefitsSummary: "Thông tin sự kiện nhập một lần trên Base Service rồi đi xuyên suốt sang giao việc, xác nhận vật tư và các quy trình kho, giảm nhập liệu lặp lại và sai sót giữa các bộ phận.",
    benefits: [
      { title: "Không nhập lại dữ liệu", text: "Thông tin sự kiện nhập một lần trên Base Service, tự chuyển sang WeWork, danh sách vật tư và các quy trình kho." },
      { title: "Giao việc tức thì", text: "Mỗi sự kiện tự có danh sách task trên WeWork theo template của kiểu sự kiện, không phải giao việc thủ công." },
      { title: "Vật tư theo masterdata", text: "Danh sách vật tư bóc tách theo masterdata Kho vật tư, thống nhất giữa các sự kiện và các bộ phận." },
      { title: "Trưởng bộ phận chủ động", text: "Mỗi trưởng bộ phận xác nhận vật tư của bộ phận mình và chọn hướng xử lý cho phần còn thiếu: điều phối hoặc mua hàng." },
      { title: "Biết trước thiếu hay đủ", text: "Vật tư đủ đi thẳng sang xuất kho; vật tư thiếu được đẩy sang điều phối hoặc mua hàng, không bị sót." },
      { title: "Dễ chuẩn hoá", text: "Chỉ cần cập nhật template trên Base Table hoặc masterdata Kho vật tư là áp dụng cho các sự kiện sau." },
    ],
    slides: [
      {
        title: "Tạo phiếu tiếp nhận yêu cầu sự kiện trên Base Service",
        desc: "Nhập thông tin sự kiện ngay trên quy trình. Mỗi kiểu sự kiện có sẵn một template công việc trên Base Table.",
        video: "/demo/su-kien/step1.mp4",
        notes: [
          "Tạo phiếu “Tiếp nhận yêu cầu sự kiện”.",
          "Chọn khách hàng, loại hình (Tiệc cưới, Sự kiện doanh nghiệp…), nhập ngày giờ, số khách, ngân sách.",
          "Template theo kiểu sự kiện trên Base Table: **bộ phận phụ trách, công việc, mốc hoàn thành**.",
          "Bấm “Gửi xử lý”.",
        ],
      },
      {
        title: "Tự động tạo task trên WeWork theo template",
        desc: "Phiếu vừa được duyệt, hệ thống tạo ngay dự án và task cho sự kiện trên WeWork theo template của kiểu sự kiện, giao cho từng bộ phận kèm hạn hoàn thành.",
        video: "/demo/su-kien/step2.mp4",
        notes: [
          "Chọn người duyệt và gửi.",
          "Bấm “Duyệt”, xác nhận thông tin cần chuẩn bị.",
          "Dự án của sự kiện được tạo tự động trên WeWork.",
          "Task chia theo bộ phận: **An ninh, Tạp vụ, Bếp, Chương trình, Phục vụ, Kế toán, Shop hoa, Kỹ thuật**, hạn theo mốc trong template.",
        ],
      },
      {
        title: "Nhập menu và yêu cầu thêm cho sự kiện",
        desc: "Tạo phiếu với thông tin menu và yêu cầu đặc biệt (bàn, khăn, ghế, thiết bị…). Đây là đầu vào để bóc tách danh sách vật tư theo masterdata Kho vật tư.",
        video: "/demo/su-kien/step3.mp4",
        notes: [
          "Nhập số khách, ngân sách, thông tin menu.",
          "Chọn nhanh yêu cầu thêm từ gợi ý có sẵn.",
          "Masterdata Kho vật tư (KHO_MASTER) là danh mục chuẩn để bóc tách vật tư.",
          "Gửi xử lý và chọn người duyệt.",
        ],
      },
      {
        title: "Bóc tách danh sách vật tư theo masterdata",
        desc: "Duyệt phiếu là hệ thống bóc tách danh sách vật tư cần dùng theo masterdata Kho vật tư (theo số khách, số bàn, món ăn…) và đối chiếu tồn kho để biết vật tư nào đủ, vật tư nào còn thiếu.",
        video: "/demo/su-kien/step4.mp4",
        notes: [
          "Duyệt và xác nhận thông tin cần chuẩn bị.",
          "Bảng vật tư tự sinh theo nhóm: **Bếp, Kỹ thuật, House Keeping, F&B, Stewarding**.",
          "Quy tắc bóc tách (RULE_NGUYEN_LIEU, RULE_DRIVER) đi kèm masterdata.",
          "Mỗi vật tư có trạng thái **Đủ / Thiếu** và hướng xử lý tương ứng.",
          "Bấm “Hoàn tất: Chuẩn bị và xác nhận vật tư”.",
        ],
      },
      {
        title: "Trưởng bộ phận xác nhận vật tư của bộ phận mình",
        desc: "Danh sách vật tư được chia về từng bộ phận. Mỗi trưởng bộ phận kiểm tra, xác nhận phần vật tư của mình và chọn hướng xử lý cho vật tư còn thiếu; các bộ phận làm song song rồi tổng hợp lại.",
        video: "/demo/su-kien/step5.mp4",
        notes: [
          "Khởi tạo 5 luồng song song: Bếp, F&B, House Keeping, Kỹ thuật, Stewarding.",
          "Trưởng bộ phận xem và xác nhận vật tư của bộ phận mình.",
          "Bấm “Hoàn tất” ở từng luồng.",
          "Tổng hợp ở bước “Xác nhận vật tư tổng”.",
        ],
      },
      {
        title: "Đủ thì xuất kho, thiếu thì điều phối hoặc mua hàng",
        desc: "Sau khi xác nhận, phiếu tự sinh sang các quy trình liên quan: vật tư đủ sang quy trình xuất kho và tạo phiếu xuất kho; vật tư còn thiếu sang quy trình điều phối hoặc quy trình mua hàng, tuỳ lựa chọn của trưởng bộ phận.",
        video: "/demo/su-kien/step6.mp4",
        notes: [
          "Phiếu “Tạo đề nghị xuất kho” trong **Quy trình nhập kho/xuất kho**, kèm đủ bảng vật tư.",
          "Vật tư còn thiếu: phiếu “Tiếp nhận thông tin mượn vật tư” trong **Quy trình điều phối vật tư từ chi nhánh**, hoặc chuyển sang **quy trình mua hàng**.",
          "Phiếu vật tư thiếu chỉ gồm vật tư còn thiếu, có số khả dụng hiện tại và số lượng cần.",
        ],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác cần chú ý · Video có thuyết minh.",
    link: "https://giaiphapdemo-tichhop.vercel.app/",
  },
  {
    slug: "san-xuat",
    title: "Quy trình sản xuất liên thông",
    accent: "từ đơn hàng, sản xuất đến mua hàng",
    summary: "Demo trên Base Service: các quy trình nhận đơn hàng, lập kế hoạch sản xuất, mua hàng NCC và thanh toán nối liền với nhau và với bảng tồn kho trên Google Sheets. Số liệu tự cập nhật theo từng bước.",
    domain: "ops",
    source: { name: "Service", base: "1.0" },
    targets: [{ name: "Google Sheets" }],
    tags: ["Base Service", "Base Table", "Google Sheets", "Sản xuất", "Tồn kho", "Mua hàng", "Thanh toán"],
    steps: [
      { title: "Nhận đơn và kiểm tra tồn kho", text: "Sales tạo đơn, khách hàng tra cứu từ Base Table, hệ thống tự đối chiếu tồn thành phẩm và lấy công thức sản phẩm." },
      { title: "Lập kế hoạch và sản xuất", text: "Bảng phối chất tự tính khối lượng từng nguyên liệu. Sản xuất xong, **tồn nguyên liệu tự trừ, thành phẩm tự nhập kho**." },
      { title: "Mua hàng NCC và thanh toán", text: "Lập đơn mua nguyên liệu, duyệt, đề nghị thanh toán. QC nhận hàng xong, **tồn nguyên liệu tự cộng**." },
    ],
    benefitsTitle: "Số liệu chảy xuyên suốt, tồn kho luôn đúng",
    benefitsSummary: "Từ đơn hàng đến sản xuất, mua hàng và thanh toán, mỗi bước đều kế thừa dữ liệu của bước trước và tự cập nhật tồn kho.",
    benefits: [
      { title: "Không nhập lại dữ liệu", text: "Khách hàng, sản phẩm, NCC, nguyên liệu lấy từ danh mục; thông tin đơn đi theo phiếu qua mọi quy trình." },
      { title: "Tính phối chất tự động", text: "Khối lượng từng nguyên liệu tự tính theo công thức và số lượng, tránh sai sót khi pha chế." },
      { title: "Tồn kho theo thời gian thực", text: "Sản xuất tự trừ nguyên liệu, nhập kho tự cộng thành phẩm, nhận hàng tự cộng nguyên liệu." },
      { title: "Biết ngay đủ hay thiếu", text: "Đơn hàng được đối chiếu tồn kho ngay khi tiếp nhận để quyết định giao ngay hay sản xuất." },
      { title: "Liên thông mua hàng – thanh toán", text: "Đơn mua được duyệt là tự sinh đề nghị thanh toán, kế toán theo dõi ngay trên quy trình." },
      { title: "Theo dõi tiến độ rõ ràng", text: "Mỗi bước có người phụ trách, thời hạn và trạng thái, dễ kiểm soát toàn bộ đơn hàng." },
    ],
    slides: [
      {
        title: "Nhận đơn hàng và kiểm tra tồn kho",
        desc: "Sales tạo phiếu tổng hợp đơn hàng gửi kế hoạch sản xuất. Thông tin khách hàng lấy từ Base Table, bảng đơn hàng tự tính thành tiền.",
        video: "/demo/san-xuat/step1.mp4",
        notes: [
          "Tạo phiếu “Sales Tổng hợp đơn hàng gửi KHSX”.",
          "Chọn mã khách hàng: tên, địa chỉ, MST **tự tra cứu từ Base Table**.",
          "Nhập sản phẩm, số lượng, đơn giá: thành tiền tự tính.",
          "TP Kinh doanh tiếp nhận, bấm “Kiểm tra tồn kho”: hệ thống **tự xác định Đủ hàng / Thiếu hàng_sản xuất** và hiển thị công thức sản phẩm.",
        ],
      },
      {
        title: "Lập kế hoạch sản xuất, tự tính phối chất",
        desc: "Đơn thiếu hàng tự chuyển sang quy trình lập kế hoạch sản xuất. Bảng phối chất tự tính khối lượng từng nguyên liệu theo công thức và số lượng cần sản xuất.",
        video: "/demo/san-xuat/step2.mp4",
        notes: [
          "Tồn thành phẩm được đối chiếu trên Google Sheets (sheet Thành phẩm).",
          "Phiếu tự sinh ở bước “Lập kế hoạch sản xuất”.",
          "**Bảng phối chất**: tổng khối lượng cần pha và khối lượng từng nguyên liệu tự tính.",
          "Kiểm tra tồn kho nguyên liệu, chọn “Đủ hàng / Triển khai sản xuất”.",
        ],
      },
      {
        title: "Sản xuất, kiểm tra chất lượng, nhập kho và giao hàng",
        desc: "Thực hiện sản xuất xong, tồn nguyên liệu trên Google Sheets tự trừ. Đạt kiểm tra chất lượng thì thành phẩm tự nhập kho, sau đó lên lịch và hoàn tất giao hàng.",
        video: "/demo/san-xuat/step3.mp4",
        notes: [
          "Chuẩn bị sản xuất, kiểm tra thiết bị.",
          "**Tồn nguyên liệu tự trừ**: ISO BUTANOL 5.082 → 4.732 (đúng 350 kg theo phối chất).",
          "Kiểm tra chất lượng thành phẩm, bấm “Đạt”.",
          "**Tồn thành phẩm TP.OPP tự cộng** khi nhập kho.",
          "Lên lịch giao hàng, đính kèm phiếu giao hàng, hoàn tất.",
        ],
      },
      {
        title: "Đơn thường niên: tạo phiếu và lập kế hoạch trực tiếp",
        desc: "Với đơn hàng thường niên, phiếu được tạo thẳng ở quy trình lập kế hoạch sản xuất. Phối chất vẫn tự tính theo số lượng mới.",
        video: "/demo/san-xuat/step4.mp4",
        notes: [
          "Tạo phiếu “Tiếp nhận sản phẩm” trong quy trình lập kế hoạch sản xuất.",
          "Chọn tình trạng “Thiếu hàng_sản xuất”.",
          "**Bảng phối chất tự tính** theo số lượng 500 kg.",
          "Kiểm tra tồn nguyên liệu, triển khai và chuẩn bị sản xuất.",
        ],
      },
      {
        title: "Sản xuất đơn thường niên, tồn kho cập nhật tức thì",
        desc: "Mỗi lần sản xuất, tồn nguyên liệu tự trừ đúng theo bảng phối chất, không cần cập nhật tay.",
        video: "/demo/san-xuat/step5.mp4",
        notes: [
          "Thực hiện sản xuất.",
          "**Tồn ISO BUTANOL tự trừ** tiếp: 4.732 → 4.682 (đúng 50 kg).",
          "Kiểm tra chất lượng, nhập kho thành phẩm.",
          "Lên lịch và hoàn tất giao hàng.",
        ],
      },
      {
        title: "Mua hàng NCC, đề nghị thanh toán và nhập kho nguyên liệu",
        desc: "Lập đơn mua nguyên liệu từ danh mục, duyệt, tạo đề nghị thanh toán. Khi QC xác nhận nhận hàng, tồn nguyên liệu tự cộng.",
        video: "/demo/san-xuat/step6.mp4",
        notes: [
          "Lập đơn mua hàng: chọn NCC và nguyên liệu **từ danh mục có sẵn** (Toluene 300 kg).",
          "Trưởng bộ phận duyệt, lập đề nghị thanh toán: **tự sinh phiếu sang quy trình thanh toán**.",
          "QC kiểm tra: kết quả nhận hàng, số lượng thực nhận.",
          "**Tồn Toluene tự cộng** trên Google Sheets (nhập 170 → 470).",
        ],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác và dữ liệu cần chú ý.",
    link: "https://giaiphapdemo-sanxuat.vercel.app/",
  },
  {
    slug: "qaqc",
    title: "Quy trình QA/QC xử lý phiếu lỗi",
    accent: "từ ghi nhận vi phạm đến giải trình và chốt kết quả",
    summary: "QA/QC ghi nhận và phát hành phiếu lỗi theo danh mục, cửa hàng trưởng giải trình cho từng lỗi trong thời hạn, QA/QC đánh giá và chốt kết quả. Quá 48 giờ không giải trình, hệ thống tự áp dụng mức xử lý đề xuất và khoá phiếu.",
    domain: "qa",
    source: { name: "Miniapp QA/QC", miniapp: true },
    targets: [],
    tags: ["QA/QC", "Miniapp", "Cửa hàng", "Phiếu lỗi", "Giải trình"],
    steps: [
      {
        title: "QA/QC ghi nhận và phát hành phiếu lỗi",
        text: "QA/QC đăng nhập ứng dụng QA/QC, chọn cửa hàng, nhân viên vi phạm và lỗi phù hợp với vai trò của nhân viên. Hệ thống tự động hiển thị thông tin nhân viên, nội dung vi phạm, cấp độ lỗi, hình thức và mức xử lý đề xuất theo danh mục đã thiết lập. QA/QC bổ sung nội dung ghi nhận, đính kèm minh chứng nếu có và phát hành phiếu. Phiếu được **tự động chuyển đến cửa hàng trưởng phụ trách**, đồng thời hệ thống **bắt đầu tính thời hạn giải trình**.",
      },
      {
        title: "Cửa hàng trưởng tiếp nhận và gửi giải trình",
        text: "Cửa hàng trưởng đăng nhập, xem các phiếu lỗi thuộc cửa hàng mình quản lý và kiểm tra thông tin nhân viên, nội dung lỗi, mức xử lý đề xuất cùng các minh chứng liên quan. Cửa hàng trưởng nhập nội dung giải trình, nguyên nhân, biện pháp khắc phục, bổ sung hình ảnh hoặc tài liệu minh chứng và gửi lại hệ thống. Mỗi nội dung giải trình được **gắn trực tiếp với từng lỗi** để tránh nhầm lẫn giữa nhiều nhân viên hoặc nhiều vi phạm.",
      },
      {
        title: "QA/QC đánh giá và chốt kết quả",
        text: "QA/QC xem xét nội dung lỗi, mức xử lý đề xuất, giải trình, minh chứng và lịch sử xử lý để đưa ra quyết định cuối cùng. Kết quả có thể **giữ nguyên, giảm, miễn hoặc điều chỉnh** mức xử lý; mọi thay đổi đều phải có lý do và được lưu lại trên hệ thống. Sau khi chốt, **phiếu được khoá** để bảo đảm tính toàn vẹn dữ liệu. Nếu cửa hàng không gửi giải trình trong vòng **48 giờ** kể từ khi phiếu được phát hành, hệ thống **tự động áp dụng mức xử lý đề xuất và khoá phiếu**.",
      },
    ],
    benefitsTitle: "Xử lý vi phạm minh bạch, đúng hạn",
    benefitsSummary: "Mọi phiếu lỗi đi qua cùng một luồng: ghi nhận theo danh mục, giải trình đúng người, đánh giá có lý do và khoá khi đã chốt.",
    benefits: [
      { title: "Ghi nhận nhanh, đúng danh mục", text: "Chọn nhân viên và lỗi là hệ thống tự hiển thị nội dung vi phạm, cấp độ, hình thức và mức xử lý đề xuất." },
      { title: "Chuyển đúng người", text: "Phiếu tự đến cửa hàng trưởng phụ trách ngay khi phát hành, không phải gửi tay." },
      { title: "Không lẫn giải trình", text: "Mỗi giải trình gắn với từng lỗi, rõ ràng khi một phiếu có nhiều nhân viên hoặc nhiều vi phạm." },
      { title: "Quyết định có lý do", text: "Giữ nguyên, giảm, miễn hay điều chỉnh mức xử lý đều phải ghi lý do và được lưu lịch sử." },
      { title: "Đúng thời hạn", text: "Hệ thống tự tính hạn giải trình; quá 48 giờ tự áp dụng mức xử lý đề xuất." },
      { title: "Dữ liệu toàn vẹn", text: "Phiếu được khoá sau khi chốt, không thể sửa đổi về sau." },
    ],
    slides: [
      {
        title: "Toàn bộ luồng xử lý phiếu lỗi QA/QC",
        desc: "Video thao tác thực tế trên ứng dụng QA/QC: phát hành phiếu lỗi, cửa hàng trưởng giải trình, QA/QC đánh giá và chốt kết quả.",
        video: "/demo/qaqc/guide.mp4",
        notes: [
          "QA/QC chọn cửa hàng, nhân viên vi phạm và lỗi; thông tin vi phạm và **mức xử lý đề xuất tự hiển thị** theo danh mục.",
          "Bổ sung nội dung ghi nhận, đính kèm minh chứng, **phát hành phiếu**: phiếu tự chuyển cho cửa hàng trưởng.",
          "Cửa hàng trưởng nhập **giải trình cho từng lỗi**: nguyên nhân, biện pháp khắc phục, minh chứng.",
          "QA/QC **giữ nguyên, giảm, miễn hoặc điều chỉnh** mức xử lý, ghi rõ lý do; phiếu được khoá sau khi chốt.",
          "Quá **48 giờ** không giải trình: hệ thống tự áp dụng mức xử lý đề xuất và khoá phiếu.",
        ],
      },
    ],
  },
  {
    slug: "artemis",
    title: "QAQC Artemis 2",
    accent: "ghi nhận lỗi, giải trình và chốt xử lý trên một ứng dụng",
    summary: "Ứng dụng QA/QC cho chuỗi cửa hàng Artemis: QA/QC tạo phiếu lỗi theo danh mục lỗi chuẩn, quản lý đơn vị giải trình ngay trên phiếu, QA/QC duyệt và chốt. Danh sách phiếu lọc theo tình trạng, mã nhân viên, bộ phận và hạn giải trình.",
    domain: "qa",
    source: { name: "QAQC Artemis 2", miniapp: true },
    targets: [],
    tags: ["QA/QC", "Phiếu lỗi", "Giải trình", "Cửa hàng", "KPI"],
    steps: [
      { title: "Phiếu lỗi theo danh mục chuẩn", text: "Chọn nhân viên là hệ thống điền tên, chức vụ, bộ phận, cửa hàng; chọn **mã lỗi chuẩn** là điền nội dung vi phạm, cấp độ, loại và **mức phạt** (ví dụ % KPI). QA/QC chỉ cần ghi nhận và phát hành." },
      { title: "Giải trình đúng đơn vị", text: "Mỗi quản lý đơn vị chỉ thấy phiếu của đơn vị mình, nhập **giải trình** ngay trên phiếu và gửi lại. Phiếu chuyển sang **QA/QC đang duyệt**, hạn giải trình hiển thị trên danh sách." },
      { title: "Duyệt và chốt", text: "QA/QC xem ghi nhận, giải trình và mức phạt rồi **duyệt & chốt**. Phiếu chuyển **Đã chốt**; danh sách có lọc theo tình trạng, bộ phận và xuất file." },
    ],
    benefitsTitle: "Một luồng phiếu lỗi thống nhất cho mọi đơn vị",
    benefitsSummary: "Từ ghi nhận đến chốt xử lý đều nằm trên một ứng dụng, mỗi vai trò thấy đúng phần việc của mình.",
    benefits: [
      { title: "Nhập nhanh, đúng chuẩn", text: "Thông tin nhân sự và mức phạt tự điền theo danh mục, hạn chế nhập sai." },
      { title: "Đúng người, đúng phiếu", text: "Quản lý đơn vị chỉ thấy và giải trình phiếu thuộc đơn vị mình." },
      { title: "Trạng thái rõ ràng", text: "Chờ giải trình → QA/QC đang duyệt → Đã chốt, kèm hạn giải trình trên từng phiếu." },
      { title: "Lọc và xuất dữ liệu", text: "Lọc theo tình trạng, mã nhân viên, bộ phận; xuất danh sách để tổng hợp." },
      { title: "Minh chứng đi kèm", text: "Ảnh QA/QC và ảnh giải trình gắn ngay trên phiếu." },
      { title: "Theo vai trò", text: "QA/QC, quản lý đơn vị, cửa hàng trưởng và nhân viên dùng chung một hệ thống với quyền khác nhau." },
    ],
    slides: [
      {
        title: "QA/QC đăng nhập và xem danh sách phiếu lỗi",
        desc: "Danh sách phiếu lỗi với tình trạng, nhân viên, mã lỗi chuẩn, cấp độ, mức phạt và hạn giải trình; lọc theo tình trạng và bộ phận.",
        video: "/demo/artemis/step1.mp4",
        notes: ["Chọn tài khoản **QA/QC** và đăng nhập.", "Xem số phiếu và các cột thông tin chính.", "Lọc theo **Tình trạng**: Chờ giải trình, QA/QC đang duyệt, Đã chốt, Quá hạn."],
      },
      {
        title: "Tạo phiếu lỗi, mức xử lý tự điền theo danh mục",
        desc: "Chọn nhân viên và mã lỗi chuẩn: thông tin nhân sự, nội dung vi phạm, cấp độ và mức phạt được điền tự động.",
        video: "/demo/artemis/step2.mp4",
        notes: ["Bấm **Tạo phiếu lỗi**.", "Chọn **mã nhân viên**: tên, bộ phận, cửa hàng/đơn vị tự điền.", "Chọn **mã lỗi chuẩn**: nội dung vi phạm, cấp độ, **mức phạt** tự điền.", "Nhập ghi nhận QA/QC và tạo phiếu: phiếu mới ở trạng thái **Chờ giải trình**."],
      },
      {
        title: "Quản lý đơn vị gửi giải trình",
        desc: "Quản lý đơn vị chỉ thấy phiếu của đơn vị mình, mở phiếu và nhập giải trình trước hạn.",
        video: "/demo/artemis/step3.mp4",
        notes: ["Đăng nhập tài khoản **quản lý đơn vị**.", "Mở phiếu vừa phát hành.", "Nhập **giải trình** và bấm **Gửi giải trình**.", "Phiếu chuyển sang **QA/QC đang duyệt**."],
      },
      {
        title: "QA/QC duyệt và chốt phiếu",
        desc: "QA/QC xem giải trình, quyết định mức xử lý và chốt phiếu.",
        video: "/demo/artemis/step4.mp4",
        notes: ["Đăng nhập lại tài khoản **QA/QC**, mở phiếu.", "Xem tình trạng, mức phạt và nội dung giải trình.", "Bấm **Duyệt & chốt**: phiếu chuyển **Đã chốt**."],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác cần chú ý.",
    link: "https://artemisqaqc.vercel.app/",
  },
  {
    slug: "vhg-qc",
    title: "VHG QC Work Center",
    accent: "kiểm soát tiến độ và chất lượng xưởng gỗ theo từng PO",
    summary: "Quality center cho xưởng gỗ nội thất: theo dõi 10 công đoạn (RML, White Wood, Paint, Finishing, Packing), chấm checklist chất lượng, đo màu X-Rite theo mốc và lưu ảnh bằng chứng cho từng PO, trong một hàng đợi việc dùng được trên cả điện thoại ngoài xưởng và máy tính văn phòng.",
    domain: "qa",
    source: { name: "VHG QC Work Center", miniapp: true },
    targets: [],
    tags: ["QC xưởng", "Sản xuất", "X-Rite", "PO", "Nội thất"],
    steps: [
      { title: "Tổng quan rủi ro theo PO", text: "Dashboard cho thấy số lượng, giá trị đơn hàng, **tiến độ theo gate**, các việc **cần hành động** và **dự báo giao hàng** dựa trên điểm nghẽn hiện tại." },
      { title: "Một hàng đợi, hai loại check", text: "**Production Check** nhập pcs hoàn thành theo công đoạn và ghi điểm nghẽn; **Quality Inspection** chấm checklist **Pass / Fail**, điểm QC cập nhật ngay, kèm ảnh bằng chứng." },
      { title: "Đo màu X-Rite theo mốc", text: "Hệ thống nhắc mốc đo (1, 3, 5, 7, 30, 45 ngày); nhập L*/a*/b* là **tự tính ΔE** so với chuẩn. Mọi cập nhật được ghi vào **Activity History**." },
    ],
    benefitsTitle: "Tiến độ và chất lượng trên cùng một màn hình",
    benefitsSummary: "QC ngoài xưởng và quản lý văn phòng cùng nhìn một nguồn dữ liệu theo PO, phát hiện sớm điểm nghẽn và lỗi chất lượng.",
    benefits: [
      { title: "Thấy sớm rủi ro giao hàng", text: "Dự báo lệch ETD theo điểm nghẽn hiện tại của từng PO." },
      { title: "Một hàng đợi việc", text: "Production Check và Quality Inspection chung một danh sách, lọc theo hôm nay, quá hạn, sắp tới." },
      { title: "Chấm QC nhanh", text: "Pass / Fail từng checkpoint, điểm QC cập nhật tức thì." },
      { title: "Đo màu chính xác", text: "ΔE tự tính so với chuẩn, ngưỡng đạt hiển thị rõ." },
      { title: "Bằng chứng đầy đủ", text: "Ảnh theo bước, theo bộ phận và ảnh máy đo lưu cùng phiếu QC." },
      { title: "Truy vết dễ dàng", text: "Activity History ghi lại mọi lần cập nhật QC theo thời gian và người thực hiện." },
    ],
    slides: [
      {
        title: "Dashboard: tổng quan rủi ro theo PO",
        desc: "QC Control Center cho thấy tổng số lượng, giá trị đơn hàng, việc cần hành động, tiến độ theo gate và dự báo giao hàng.",
        video: "/demo/vhg/step1.mp4",
        notes: ["Đăng nhập vai trò **Manager**.", "Mở **Cần hành động**: lệch màu, quá hạn đo màu, thiếu NVL…", "Xem **tiến độ PO theo gate** và mức rủi ro.", "Xem **dự báo giao hàng** theo điểm nghẽn."],
      },
      {
        title: "Production Check: cập nhật tiến độ công đoạn",
        desc: "Nhập số lượng hoàn thành hôm nay cho từng công đoạn, đánh dấu cụm bị lỗi và ghi chi tiết điểm nghẽn.",
        video: "/demo/vhg/step2.mp4",
        notes: ["Mở việc **Cập nhật tiến độ PO** trong QC Work.", "Chọn công đoạn, nhập **pcs hôm nay**.", "Xem cụm/bộ phận lỗi và **chi tiết điểm nghẽn**.", "Bấm **Lưu tiến độ hôm nay**."],
      },
      {
        title: "Quality Inspection: chấm checkpoint Pass / Fail",
        desc: "Mở phiếu duyệt mẫu, chấm từng checkpoint; điểm QC cập nhật ngay và ảnh bằng chứng theo bước.",
        video: "/demo/vhg/step3.mp4",
        notes: ["Mở việc **Duyệt mẫu** trong QC Work.", "Mở checkpoint, xem lý do và hướng xử lý.", "Chuyển **Fail → Pass**: **điểm QC** cập nhật.", "Xem ảnh theo bước và bấm **Gửi phiếu QC**."],
      },
      {
        title: "Đo màu X-Rite theo mốc",
        desc: "Nhập L*/a*/b* của mốc đo hôm nay, hệ thống tính ΔE so với chuẩn và so với ngưỡng đạt.",
        video: "/demo/vhg/step4.mp4",
        notes: ["Mở việc **Đo màu** đến hạn.", "Xem lịch đo theo mốc và các lần đo trước.", "Nhập **L*, a*, b***: **ΔE** tự tính.", "Bấm **Lưu kết quả đo màu**."],
      },
      {
        title: "Activity History",
        desc: "Mọi lần cập nhật Production Check và Quality Inspection được ghi lại theo thời gian và người thực hiện.",
        video: "/demo/vhg/step5.mp4",
        notes: ["Mở **Activity History**.", "Lần đo màu vừa lưu xuất hiện ngay đầu danh sách."],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác cần chú ý.",
    link: "https://qaqcvhg.vercel.app/",
  },
  {
    slug: "lafco",
    title: "LAFCO Workforce Hub",
    accent: "chấm công và lương theo đúng nghiệp vụ từng đơn vị",
    summary: "Hệ thống công lương cho PLNC Lào Cai: mỗi người dùng vào đúng giao diện theo phòng ban. Lò cao chấm điểm bán thành phẩm theo sheet CLC/LLC, Mỏ Apatit theo nhật trình lái xe, Thủy điện Cốc San theo lịch trực và nhật trình vận hành; quản lý duyệt khai báo rồi tổng hợp công và lương.",
    domain: "hr",
    source: { name: "LAFCO Workforce Hub", miniapp: true },
    targets: [],
    tags: ["Chấm công", "Lương", "Lò cao", "Mỏ Apatit", "Thủy điện"],
    steps: [
      { title: "Mỗi đơn vị một cách chấm công", text: "Lò cao chấm theo **điểm BTP**, dừng SX, công khác; Mỏ Apatit theo **nhật trình xe** (chuyến, khối lượng); Thủy điện theo **ca trực và nhật trình vận hành**; văn phòng theo giờ vào/ra." },
      { title: "Khai báo và duyệt", text: "Nhân viên hoặc tổ trưởng **khai báo** theo ngày; quản đốc, quản lý **duyệt khai báo** và điều chỉnh ngay trên bảng công." },
      { title: "Tổng hợp công và lương", text: "Đơn giá theo mẫu LLC, **bảng thanh toán lương tự tính** từ bảng công đã duyệt; Mỏ Apatit có **tổng hợp công final** cho từng lái xe." },
    ],
    benefitsTitle: "Đúng nghiệp vụ từng đơn vị, chung một hệ thống",
    benefitsSummary: "Không còn gom file chấm công riêng lẻ: dữ liệu đi từ khai báo, duyệt đến bảng lương trên cùng một nơi.",
    benefits: [
      { title: "Đúng cách chấm công thực tế", text: "Mỗi đơn vị giữ cách tính riêng: điểm BTP, nhật trình xe, ca trực." },
      { title: "Đúng giao diện theo vai trò", text: "Nhân viên, tổ trưởng, quản đốc, quản lý xe máy, phụ trách nhà máy thấy đúng phần việc." },
      { title: "Duyệt tập trung", text: "Các khai báo chờ duyệt hiển thị một chỗ, duyệt từng dòng hoặc mở bảng công." },
      { title: "Lương tự tính", text: "Bảng thanh toán tính từ đơn giá và bảng công, ô quản lý nhập được đánh dấu riêng." },
      { title: "Theo dõi sản lượng", text: "Chuyến, khối lượng, kWh theo ca được tổng hợp cùng bảng công." },
      { title: "Minh bạch với người lao động", text: "Mỗi người xem được bảng công và báo cáo của chính mình." },
    ],
    slides: [
      {
        title: "Nhân viên Lò cao xem bảng công và khai báo bổ sung",
        desc: "Chọn người dùng theo phòng ban, xem lịch công tháng với điểm BTP từng ngày và khai báo bổ sung.",
        video: "/demo/lafco/step1.mp4",
        notes: ["Chọn người dùng **Nhân viên Lò cao** và đăng nhập.", "Xem tổng **ngày làm, điểm BTP, dừng SX, công khác**.", "Mở **chi tiết ngày** trên lịch công.", "**Khai báo bổ sung**: trạng thái ngày, điểm BTP, ghi chú, rồi lưu."],
      },
      {
        title: "Quản đốc duyệt khai báo",
        desc: "Quản đốc Lò cao xem các dữ liệu chờ xác nhận và duyệt khai báo theo ngày của nhân sự.",
        video: "/demo/lafco/step2.mp4",
        notes: ["Đổi sang **Quản đốc PX Lò cao**.", "Xem **ngày chờ duyệt** và việc cần xử lý.", "Mở **Duyệt khai báo**, bấm **Duyệt** từng dòng.", "Xem **Nhân sự & bảng công** của tổ."],
      },
      {
        title: "Thanh toán lương theo mẫu LLC",
        desc: "Đơn giá BTP, dừng SX, công khác theo mẫu LLC; bảng thanh toán lương tự tính tổng lương, khấu trừ và thực lĩnh.",
        video: "/demo/lafco/step3.mp4",
        notes: ["Mở **Thanh toán lương**.", "Xem **đơn giá** theo mẫu LLC.", "Bảng lương **tự tính** tổng lương, BHXH, thực lĩnh, trạng thái rà soát.", "Mở **Chi tiết** từng người."],
      },
      {
        title: "Mỏ Apatit: nhật trình xe và tổng hợp công",
        desc: "Lái xe khai báo nhật trình (chuyến, khối lượng); quản lý xe máy duyệt và tổng hợp công final.",
        video: "/demo/lafco/step4.mp4",
        notes: ["Lái xe xem **tổng chuyến, khối lượng** và **nhật trình xe**.", "Quản lý xe máy xem **nhật trình chờ duyệt**.", "Mở **Tổng hợp công final**: tổng công, chuyến, tấn, trạng thái sẵn sàng."],
      },
      {
        title: "Thủy điện Cốc San: lịch trực và nhật trình vận hành",
        desc: "Phụ trách nhà máy theo dõi nhật trình ca, sản lượng kWh, phân kíp lịch trực và bảng công vận hành.",
        video: "/demo/lafco/step5.mp4",
        notes: ["Đổi sang **Phụ trách nhà máy**.", "Xem nhật trình ca, đã duyệt, chờ duyệt, **sản lượng tháng**.", "Mở **Phân kíp & lịch trực**, **Nhật trình vận hành**, **Bảng công vận hành**."],
      },
    ],
    slideHint: "Khung đỏ trong video: thao tác cần chú ý.",
    link: "https://lafcoworkforce.vercel.app/",
  },
];

export const getDemo = (slug: string) => DEMOS.find((d) => d.slug === slug) ?? null;
export const demoHref = (slug: string) => `/demo/${slug}/`;

/** Chuỗi tìm kiếm của một demo: tiêu đề, mô tả, tag, các bước, lợi ích, slide (không dấu). */
const haystack = (d: Demo) =>
  norm([
    d.title, d.accent, d.summary, d.source.name, ...d.targets.map((t) => t.name), ...d.tags, d.link ?? "",
    ...[...d.steps, ...d.benefits].flatMap((x) => [x.title, x.text]),
    ...d.slides.flatMap((x) => [x.title, x.desc, ...x.notes]),
  ].join(" ").replace(/\*\*/g, ""));

const uniq = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b, "vi"));
const appsOfDemo = (d: Demo) => [d.source, ...d.targets];

/** Hệ thống ngoài Base có trong các demo (không phụ thuộc phiên bản). */
export const externalApps = (list: Demo[] = DEMOS) => uniq(list.flatMap(appsOfDemo).filter((a) => !a.base && !a.miniapp).map((a) => a.name));
/** Miniapp có trong các demo. */
export const miniApps = (list: Demo[] = DEMOS) => uniq(list.flatMap(appsOfDemo).filter((a) => a.miniapp).map((a) => a.name));

/** Phiên bản đang lọc; "" = chưa chọn (mọi phiên bản). */
export type VersionFilter = Version | "webapp" | "";
export const demoVersionLabel = (version: Exclude<VersionFilter, "">) =>
  version === "webapp" ? "Web app" : `Base ${version}`;

/** Demo thuộc phiên bản: chưa chọn phiên bản, có app Base đúng phiên bản, hoặc chỉ gồm hệ thống ngoài. */
const inVersion = (d: Demo, v: VersionFilter) => {
  if (!v) return true;
  const apps = appsOfDemo(d);
  const hasWebApp = apps.some((app) => app.miniapp);
  if (v === "webapp") return hasWebApp;
  const versioned = apps.filter((app) => app.base);
  return versioned.length ? versioned.some((app) => app.base === v) : !hasWebApp;
};
/** App khớp lựa chọn trong dropdown: cùng tên, và nếu là app Base thì cùng phiên bản (khi đã chọn phiên bản). */
const sameApp = (a: DemoApp, name: string, v: VersionFilter) => a.name === name && (!a.base || !v || v === "webapp" || a.base === v);

export type DemoFilter = { version: VersionFilter; source: string; target: string; domain: DemoDomain | "" };
export const EMPTY_FILTER: DemoFilter = { version: "", source: "", target: "", domain: "" };

/** Tìm demo: đúng phiên bản, phần mềm nguồn / app đích đã chọn và khớp mọi từ khoá (không dấu); ưu tiên khớp ở tiêu đề. */
export function searchDemos(q: string, f: DemoFilter = EMPTY_FILTER, list: Demo[] = DEMOS): Demo[] {
  const toks = tokensOf(q);
  const picked = list.filter((d) =>
    inVersion(d, f.version) &&
    (!f.domain || d.domain === f.domain) &&
    (!f.source || sameApp(d.source, f.source, f.version)) &&
    (!f.target || d.targets.some((t) => sameApp(t, f.target, f.version))));
  if (!toks.length) return picked;
  return picked
    .filter((d) => { const h = haystack(d); return toks.every((t) => h.includes(t)); })
    .map((d) => ({ d, score: toks.filter((t) => norm(`${d.title} ${d.accent}`).includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.d);
}

/** Số liệu tổng quan cho trang /demo/. Demo chỉ gồm hệ thống ngoài được tính ở cả hai phiên bản. */
export function demoStats(list: Demo[] = DEMOS) {
  const ext = externalApps(list);
  return {
    total: list.length,
    v3: list.filter((d) => inVersion(d, "3.0")).length,
    v1: list.filter((d) => inVersion(d, "1.0")).length,
    externals: ext,
    withExternal: list.filter((d) => appsOfDemo(d).some((a) => !a.base && !a.miniapp)).length,
  };
}

/** Chia danh sách demo theo nghiệp vụ, giữ thứ tự DEMO_DOMAINS, bỏ nhóm trống. */
export const groupByDomain = (list: Demo[]) =>
  DEMO_DOMAINS.map((g) => ({ ...g, demos: list.filter((d) => d.domain === g.key) })).filter((g) => g.demos.length);
