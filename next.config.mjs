const nextConfig = {
  trailingSlash: true,
  async redirects() {
    return [61, 62, 63, 64, 65, 66].map((id) => ({
      source: `/v1/crm/crm-${id}/`,
      destination: `/v3/datasets/crm-${id}/`,
      permanent: true,
    }));
  },
  images: { unoptimized: true },
  // Mã build cố định: trang không đổi nội dung thì file giữ nguyên giữa các lần build,
  // Vercel bỏ qua không tải lại (gói free giới hạn 5.000 file tải lên/ngày).
  generateBuildId: async () => "static",
};
export default nextConfig;
