/**
 * Chạy Next.js có server (không còn xuất tĩnh) để có proxy /api/proxy cho tab "Thử API".
 * Các trang tài liệu vẫn được dựng sẵn lúc build (generateStaticParams), dữ liệu vẫn nằm trong repo (data/).
 */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
