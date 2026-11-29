import type { Version } from "./schema";
import { norm, tokensOf } from "./search";

/**
 * Nội dung module Demo tích hợp. Thêm demo mới: thêm một phần tử vào DEMOS, đặt video ở public/demo/<slug>/.
 * Chữ đậm trong mô tả viết bằng **...** (component demo/Rich hiển thị).
 */
export type DemoTile = { title: string; text: string };
/** App trong một luồng tích hợp. Có `base` = app nội bộ Base (lọc theo phiên bản); không có = hệ thống ngoài (Google Drive, KiotViet…). */
export type DemoApp = { name: string; base?: Version };
/** Nhóm nghiệp vụ để chia demo trên trang /demo/. */
export const DEMO_DOMAINS = [
  { key: "finance", label: "Kế toán & Tài chính", desc: "Chứng từ, thanh toán, đối soát, lưu trữ hồ sơ." },
  { key: "hr", label: "Nhân sự", desc: "Tuyển dụng, chấm công, nghỉ phép, tính lương." },
  { key: "sales", label: "Bán hàng & CRM", desc: "Khách hàng, cơ hội, đơn hàng, kênh bán." },
  { key: "ops", label: "Quản lý tồn kho", desc: "Vật tư, định mức, xuất nhập kho, điều phối giữa các chi nhánh." },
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
export const externalApps = (list: Demo[] = DEMOS) => uniq(list.flatMap(appsOfDemo).filter((a) => !a.base).map((a) => a.name));

/** Phiên bản đang lọc; "" = chưa chọn (mọi phiên bản). */
export type VersionFilter = Version | "";

/** Demo thuộc phiên bản: chưa chọn phiên bản, có app Base đúng phiên bản, hoặc chỉ gồm hệ thống ngoài. */
const inVersion = (d: Demo, v: VersionFilter) => { if (!v) return true; const b = appsOfDemo(d).filter((a) => a.base); return !b.length || b.some((a) => a.base === v); };
/** App khớp lựa chọn trong dropdown: cùng tên, và nếu là app Base thì cùng phiên bản (khi đã chọn phiên bản). */
const sameApp = (a: DemoApp, name: string, v: VersionFilter) => a.name === name && (!a.base || !v || a.base === v);

export type DemoFilter = { version: VersionFilter; source: string; target: string };
export const EMPTY_FILTER: DemoFilter = { version: "", source: "", target: "" };

/** Tìm demo: đúng phiên bản, phần mềm nguồn / app đích đã chọn và khớp mọi từ khoá (không dấu); ưu tiên khớp ở tiêu đề. */
export function searchDemos(q: string, f: DemoFilter = EMPTY_FILTER, list: Demo[] = DEMOS): Demo[] {
  const toks = tokensOf(q);
  const picked = list.filter((d) =>
    inVersion(d, f.version) &&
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
    withExternal: list.filter((d) => appsOfDemo(d).some((a) => !a.base)).length,
  };
}

/** Chia danh sách demo theo nghiệp vụ, giữ thứ tự DEMO_DOMAINS, bỏ nhóm trống. */
export const groupByDomain = (list: Demo[]) =>
  DEMO_DOMAINS.map((g) => ({ ...g, demos: list.filter((d) => d.domain === g.key) })).filter((g) => g.demos.length);
