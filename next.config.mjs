/** Xuất tĩnh: không backend, dữ liệu nằm trong repo (data/). */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
