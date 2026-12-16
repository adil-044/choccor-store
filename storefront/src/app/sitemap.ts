import type { MetadataRoute } from "next";
import { listProductHandles } from "@/lib/medusa";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "/",
    "/shop/",
    "/apparel/",
    "/fundraiser/",
    "/our-story/",
    "/contact/",
    "/faq/",
    "/shipping/",
    "/returns/",
    "/privacy/",
  ];

  let productRoutes: string[] = [];
  try {
    const handles = await listProductHandles();
    productRoutes = handles
      .filter(
        (h) =>
          h !== "build-your-own-bar-milk" &&
          h !== "build-your-own-bar-half-and-half"
      )
      .map((h) => `/products/${h}/`);
  } catch {
    productRoutes = [];
  }

  return [...staticRoutes, ...productRoutes].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date(),
    changeFrequency: path.startsWith("/products/") ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/products/") ? 0.7 : 0.8,
  }));
}
