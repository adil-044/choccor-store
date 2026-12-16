import { execSync } from "node:child_process";
import type { NextConfig } from "next";

function resolveDeploymentId(): string {
  const fromEnv =
    process.env.GIT_SHA ||
    process.env.SOURCE_VERSION ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA;
  if (fromEnv) return fromEnv.slice(0, 12);
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    return `build-${Date.now()}`;
  }
}

const deploymentId = resolveDeploymentId();

/**
 * Self-hosted Next.js (VPS + Caddy at choccor.store).
 * No static export / GitHub Pages basePath.
 *
 * `deploymentId` enables Next.js skew protection so stale tabs after a deploy
 * reload cleanly instead of throwing "Application error: a client-side exception".
 */
const nextConfig: NextConfig = {
  deploymentId,
  generateBuildId: async () => deploymentId,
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
    optimizePackageImports: ["gsap", "motion"],
    // Cross-fade route swaps so main never flashes empty cream.
    viewTransition: true,
  },
};

export default nextConfig;
