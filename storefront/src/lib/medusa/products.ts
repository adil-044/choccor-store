import { unstable_cache } from "next/cache";
import {
  PRODUCTS,
  type ChoccorProduct,
  featuredProducts,
  productsBySection,
} from "@/lib/catalog";
import { withBasePath } from "@/lib/paths";
import { hasPublishableKey, medusa } from "./client";
import { getCanadaRegion } from "./region";

export type StorefrontProduct = {
  id: string;
  handle: string;
  title: string;
  subtitle?: string;
  description: string;
  category: ChoccorProduct["category"];
  image: string;
  imageAlt: string;
  gallery?: { src: string; alt: string }[];
  featured?: boolean;
  homepageSection?: ChoccorProduct["homepageSection"];
  ingredients?: string[];
  exampleOnly?: boolean;
  source: "medusa" | "fallback";
  /** First sellable variant id — required for Medusa cart line items. */
  variantId: string | null;
  /** CAD amount from Medusa calculated_price, or null → Price coming soon. */
  priceAmount: number | null;
  currencyCode: string;
  canAddToCart: boolean;
};

type MedusaImage = { url?: string | null };
type MedusaVariant = {
  id?: string;
  calculated_price?: {
    calculated_amount?: number | null;
    currency_code?: string | null;
  } | null;
  prices?: { amount?: number | null; currency_code?: string | null }[];
};
type MedusaProduct = {
  id: string;
  handle?: string | null;
  title?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  images?: MedusaImage[] | null;
  variants?: MedusaVariant[] | null;
  metadata?: Record<string, unknown> | null;
};

function resolveAssetUrl(src: string | null | undefined, fallback: string): string {
  if (!src) return withBasePath(fallback);
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  return withBasePath(src.startsWith("/") ? src : `/${src}`);
}

function pickPrice(variant: MedusaVariant | undefined): {
  amount: number | null;
  currencyCode: string;
} {
  const calc = variant?.calculated_price;
  if (calc?.calculated_amount != null && !Number.isNaN(Number(calc.calculated_amount))) {
    return {
      amount: Number(calc.calculated_amount),
      currencyCode: (calc.currency_code || "cad").toLowerCase(),
    };
  }
  const cad = variant?.prices?.find(
    (p) => (p.currency_code || "").toLowerCase() === "cad"
  );
  if (cad?.amount != null) {
    // Legacy shape: amounts may be minor units — Medusa v2 Store API usually
    // returns major units on calculated_price; raw prices can be cents.
    const raw = Number(cad.amount);
    const amount = Number.isInteger(raw) && raw >= 1000 ? raw / 100 : raw;
    return { amount, currencyCode: "cad" };
  }
  return { amount: null, currencyCode: "cad" };
}

function enrichFromLocal(handle: string): ChoccorProduct | undefined {
  return PRODUCTS.find((p) => p.handle === handle);
}

function mapProduct(raw: MedusaProduct): StorefrontProduct {
  const handle = raw.handle || raw.id;
  const local = enrichFromLocal(handle);
  const variant = raw.variants?.[0];
  const { amount, currencyCode } = pickPrice(variant);
  const image = resolveAssetUrl(
    raw.thumbnail || raw.images?.[0]?.url,
    local?.image || "/products/baileys-dream.webp"
  );
  const gallery =
    raw.images
      ?.map((img) => ({
        src: resolveAssetUrl(img.url, image),
        alt: raw.title || local?.imageAlt || "Product photo",
      }))
      .filter((g, i, arr) => arr.findIndex((x) => x.src === g.src) === i) ||
    local?.gallery?.map((g) => ({
      src: withBasePath(g.src),
      alt: g.alt,
    }));

  const canAddToCart = Boolean(variant?.id) && amount != null;

  return {
    id: raw.id,
    handle,
    title: raw.title || local?.title || handle,
    subtitle: local?.subtitle,
    description: raw.description || local?.description || "",
    category: local?.category || "chocolate",
    image,
    imageAlt: local?.imageAlt || raw.title || "Product photo",
    gallery,
    featured: local?.featured,
    homepageSection: local?.homepageSection,
    ingredients: local?.ingredients,
    exampleOnly: local?.exampleOnly,
    source: "medusa",
    variantId: variant?.id || null,
    priceAmount: amount,
    currencyCode,
    canAddToCart,
  };
}

function asFallback(product: ChoccorProduct): StorefrontProduct {
  const { openQuestions: _omit, pricePlaceholder: _pp, priceLabel: _pl, ...rest } =
    product;
  void _omit;
  void _pp;
  void _pl;
  return {
    ...rest,
    image: withBasePath(product.image),
    gallery: product.gallery?.map((g) => ({
      ...g,
      src: withBasePath(g.src),
    })),
    source: "fallback",
    variantId: null,
    priceAmount: null,
    currencyCode: "cad",
    canAddToCart: false,
  };
}

const PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+metadata,*images";

async function fetchMedusaProducts(): Promise<StorefrontProduct[] | null> {
  if (!hasPublishableKey()) return null;
  try {
    const region = await getCanadaRegion();
    const res = await Promise.race([
      medusa.store.product.list({
        limit: 100,
        region_id: region?.id,
        fields: PRODUCT_FIELDS,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Medusa timeout")), 8000)
      ),
    ]);
    const list = ((res.products || []) as MedusaProduct[])
      .map(mapProduct)
      .filter((p) => Boolean(p.handle));
    return list.length ? list : null;
  } catch {
    return null;
  }
}

export const getMedusaProducts = unstable_cache(
  fetchMedusaProducts,
  ["medusa-products-cad"],
  { revalidate: 60, tags: ["products"] }
);

export async function getHomepageProducts(): Promise<{
  featured: StorefrontProduct[];
  juices: StorefrontProduct[];
  tray: StorefrontProduct[];
  byob: StorefrontProduct[];
  source: "medusa" | "fallback";
}> {
  const fallback = {
    featured: featuredProducts().map(asFallback),
    juices: productsBySection("juices").map(asFallback),
    tray: productsBySection("tray").map(asFallback),
    byob: productsBySection("byob").map(asFallback),
    source: "fallback" as const,
  };

  const mapped = await getMedusaProducts();
  if (!mapped) return fallback;

  const byHandle = new Map(mapped.map((p) => [p.handle, p]));
  const pick = (list: ChoccorProduct[]) =>
    list.map((p) => byHandle.get(p.handle) || asFallback(p));

  // Prefer Medusa featured/section tagging when local enrichment missing:
  const medusaFeatured = mapped.filter((p) => p.featured).slice(0, 8);

  return {
    featured: pick(featuredProducts()).length
      ? pick(featuredProducts())
      : medusaFeatured.length
        ? medusaFeatured
        : mapped.slice(0, 8),
    juices: pick(productsBySection("juices")),
    tray: pick(productsBySection("tray")),
    byob: pick(productsBySection("byob")),
    source: "medusa",
  };
}

export async function getCatalogProducts(): Promise<{
  products: StorefrontProduct[];
  source: "medusa" | "fallback";
}> {
  const mapped = await getMedusaProducts();
  if (mapped) {
    return { products: mapped.filter((p) => !p.exampleOnly), source: "medusa" };
  }
  return {
    products: PRODUCTS.filter((p) => !p.exampleOnly).map(asFallback),
    source: "fallback",
  };
}

export async function getStorefrontProduct(
  handle: string
): Promise<StorefrontProduct | null> {
  const mapped = await getMedusaProducts();
  if (mapped) {
    const hit = mapped.find((p) => p.handle === handle);
    if (hit) return hit;
  }
  const local = PRODUCTS.find((p) => p.handle === handle);
  return local ? asFallback(local) : null;
}

export async function listProductHandles(): Promise<string[]> {
  const mapped = await getMedusaProducts();
  if (mapped?.length) return mapped.map((p) => p.handle);
  return PRODUCTS.map((p) => p.handle);
}

export function withLocalAssetPaths(product: ChoccorProduct): StorefrontProduct {
  return asFallback(product);
}

/** @deprecated import from `@/lib/medusa/products` */
export type { StorefrontProduct as StorefrontProductType };
