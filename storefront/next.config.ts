import type { NextConfig } from "next";

/**
 * Self-hosted Next.js (VPS + Caddy at choccor.store).
 * No static export / GitHub Pages basePath.
 */
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.choccor.store", pathname: "/**" },
      { protocol: "https", hostname: "**.choccor.store", pathname: "/**" },
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", pathname: "/**" },
      // Common Medusa / S3 / CDN hosts for product media
      { protocol: "https", hostname: "**.amazonaws.com", pathname: "/**" },
      { protocol: "https", hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com", pathname: "/**" },
      { protocol: "https", hostname: "**.supabase.co", pathname: "/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  trailingSlash: true,
  experimental: {
    optimizePackageImports: ["gsap"],
  },
};

export default nextConfig;
