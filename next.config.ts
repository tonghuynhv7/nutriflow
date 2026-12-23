import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gói gọn máy chủ và thư viện cần thiết cho Docker. Chạy trên máy vẫn dùng "next start".
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: { position: "bottom-right" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
