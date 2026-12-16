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
      { protocol: "https", hostname: "**.amazonaws.com", pathname: "/**" },
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
        pathname: "/**",
      },
      { protocol: "https", hostname: "**.supabase.co", pathname: "/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: "/build-a-box",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/build-a-box/",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/build-your-own-bar",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/build-your-own-bar/",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/byob",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/byob/",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/juices",
        destination: "/shop/?category=drinks",
        permanent: true,
      },
      {
        source: "/juices/",
        destination: "/shop/?category=drinks",
        permanent: true,
      },
      {
        source: "/products/build-your-own-bar-milk",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/products/build-your-own-bar-milk/",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/products/build-your-own-bar-half-and-half",
        destination: "/shop/",
        permanent: true,
      },
      {
        source: "/products/build-your-own-bar-half-and-half/",
        destination: "/shop/",
        permanent: true,
      },
    ];
  },
  experimental: {
    optimizePackageImports: ["gsap"],
  },
};

export default nextConfig;
