/** Xuất tĩnh: không backend, dữ liệu nằm trong repo (data/). */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Mã build cố định: trang không đổi nội dung thì file giữ nguyên giữa các lần build,
  // Vercel bỏ qua không tải lại (gói free giới hạn 5.000 file tải lên/ngày).
  generateBuildId: async () => "static",
};
export default nextConfig;
