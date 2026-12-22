import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  images: {
    // Görseller Unsplash CDN'i tarafından boyutlandırılır (bkz. lib/imageLoader.ts).
    // Kendi sunucunuza taşıdığınızda bu iki satırı silmeniz yeterli.
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560, 3840],
    imageSizes: [96, 160, 256, 384],
  },
};

export default nextConfig;
