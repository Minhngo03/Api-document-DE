const nextConfig = {
  trailingSlash: true,
  async redirects() {
    const datasets = [61, 62, 63, 64, 65, 66].map((id) => ({
      source: `/v1/crm/crm-${id}/`,
      destination: `/v3/datasets/crm-${id}/`,
      permanent: true,
    }));
    const project = ["project-edit", "project-managers", "project-members", "project-remove-users", "project-extra", "tasklist-edit", "task-extra"];
    return [
      ...datasets,
      { source: "/v3/project/", destination: "/v1/wework/", permanent: true },
      ...project.map((id) => ({ source: `/v3/project/${id}/`, destination: `/v1/wework/${id}/`, permanent: true })),
    ];
  },
  images: { unoptimized: true },
  // Mã build cố định: trang không đổi nội dung thì file giữ nguyên giữa các lần build,
  // Vercel bỏ qua không tải lại (gói free giới hạn 5.000 file tải lên/ngày).
  generateBuildId: async () => "static",
};
export default nextConfig;
