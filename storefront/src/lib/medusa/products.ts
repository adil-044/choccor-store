import { unstable_cache } from "next/cache";
import {
  PRODUCTS,
  type ChoccorProduct,
  featuredProducts,
  productsBySection,
} from "@/lib/catalog";
import {
  DEMO_CART_ENABLED,
  demoPriceForHandle,
  demoVariantId,
} from "@/lib/demoCart";
import { withBasePath } from "@/lib/paths";
import {
  categoryLabelFromHandle,
  KNOWN_CATEGORY_HANDLES,
} from "./categories";
import { hasPublishableKey, medusa } from "./client";
import { getCanadaRegion } from "./region";

export type StorefrontProduct = {
  id: string;
  handle: string;
  title: string;
  subtitle?: string;
  description: string;
  category: ChoccorProduct["category"];
  /** Medusa product category handle when available (e.g. chocolates, drinks). */
  categoryHandle?: string | null;
  categoryName?: string | null;
  image: string;
  imageAlt: string;
  gallery?: { src: string; alt: string }[];
  featured?: boolean;
  homepageSection?: ChoccorProduct["homepageSection"];
  ingredients?: string[];
  exampleOnly?: boolean;
  source: "medusa" | "fallback";
  variantId: string | null;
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
type MedusaCategory = { id?: string; name?: string | null; handle?: string | null };
type MedusaProduct = {
  id: string;
  handle?: string | null;
  title?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  images?: MedusaImage[] | null;
  variants?: MedusaVariant[] | null;
  categories?: MedusaCategory[] | null;
  metadata?: Record<string, unknown> | null;
};

const DELETED_HANDLES = new Set([
  "build-your-own-bar-milk",
  "build-your-own-bar-half-and-half",
  "fundraiser-donation",
]);

function resolveAssetUrl(src: string | null | undefined, fallback: string): string {
  if (!src) return withBasePath(fallback);
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  return withBasePath(src.startsWith("/") ? src : `/${src}`);
}

/**
 * Prefer Medusa `calculated_price.calculated_amount` (major units in Store API v2).
 * Fall back to variant prices array when calculated price is missing.
 */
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
    const raw = Number(cad.amount);
    // Legacy price rows may still be stored in cents (e.g. 600 → CA$6).
    const amount = Number.isInteger(raw) && raw >= 100 ? raw / 100 : raw;
    return { amount, currencyCode: "cad" };
  }
  return { amount: null, currencyCode: "cad" };
}

function enrichFromLocal(handle: string): ChoccorProduct | undefined {
  return PRODUCTS.find((p) => p.handle === handle);
}

/** Local-only fallback mapping when Medusa categories are absent. */
function localCategoryHandle(local?: ChoccorProduct): string | null {
  if (!local) return null;
  switch (local.category) {
    case "juice":
      return "drinks";
    case "bar":
      return "bars";
    case "chocolate":
    case "bites":
    case "tray":
      return "chocolates";
    case "custom":
      return "lifestyle";
    default:
      return "chocolates";
  }
}

function pickMedusaCategory(categories: MedusaCategory[] | null | undefined): {
  handle: string | null;
  name: string | null;
} {
  const list = categories || [];
  const known = list.find((c) =>
    (KNOWN_CATEGORY_HANDLES as readonly string[]).includes(c.handle || "")
  );
  const chosen = known || list[0];
  return {
    handle: chosen?.handle || null,
    name: chosen?.name || null,
  };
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

  const medusaCat = pickMedusaCategory(raw.categories);
  const categoryHandle =
    medusaCat.handle || localCategoryHandle(local) || null;
  const categoryName =
    medusaCat.name ||
    categoryLabelFromHandle(categoryHandle) ||
    null;

  const canAddToCart = Boolean(variant?.id) && amount != null;

  return {
    id: raw.id,
    handle,
    title: raw.title || local?.title || handle,
    subtitle: local?.subtitle,
    description: raw.description || local?.description || "",
    category: local?.category || "chocolate",
    categoryHandle,
    categoryName,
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
  const categoryHandle = localCategoryHandle(product);
  const demoPrice =
    DEMO_CART_ENABLED && !hasPublishableKey()
      ? demoPriceForHandle(product.handle)
      : null;
  const useDemo = demoPrice != null;
  return {
    ...rest,
    image: withBasePath(product.image),
    gallery: product.gallery?.map((g) => ({
      ...g,
      src: withBasePath(g.src),
    })),
    categoryHandle,
    categoryName: categoryLabelFromHandle(categoryHandle),
    source: "fallback",
    variantId: useDemo ? demoVariantId(product.handle) : null,
    priceAmount: useDemo ? demoPrice : null,
    currencyCode: "cad",
    canAddToCart: useDemo,
  };
}

const PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+metadata,*images,*categories";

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
      .filter((p) => Boolean(p.handle) && !DELETED_HANDLES.has(p.handle));
    return list.length ? list : null;
  } catch {
    return null;
  }
}

export const getMedusaProducts = unstable_cache(
  fetchMedusaProducts,
  ["medusa-products-cad-v3"],
  { revalidate: 60, tags: ["products"] }
);

export async function getHomepageProducts(): Promise<{
  featured: StorefrontProduct[];
  juices: StorefrontProduct[];
  tray: StorefrontProduct[];
  source: "medusa" | "fallback";
}> {
  const fallback = {
    featured: featuredProducts().map(asFallback),
    juices: productsBySection("juices").map(asFallback),
    tray: productsBySection("tray").map(asFallback),
    source: "fallback" as const,
  };

  const mapped = await getMedusaProducts();
  if (!mapped) return fallback;

  const byHandle = new Map(mapped.map((p) => [p.handle, p]));
  const pick = (list: ChoccorProduct[]) =>
    list.map((p) => byHandle.get(p.handle) || asFallback(p));

  const medusaFeatured = mapped.filter((p) => p.featured).slice(0, 8);
  const drinks = mapped
    .filter((p) => p.categoryHandle === "drinks" || p.category === "juice")
    .slice(0, 6);

  // Chocolate tray stays under Chocolates — still featured on the homepage.
  const trayFromMedusa = mapped.filter(
    (p) => p.handle === "chocolate-tray" || p.category === "tray"
  );

  return {
    featured: pick(featuredProducts()).length
      ? pick(featuredProducts())
      : medusaFeatured.length
        ? medusaFeatured
        : mapped.slice(0, 8),
    juices: drinks.length ? drinks : pick(productsBySection("juices")),
    tray: trayFromMedusa.length
      ? trayFromMedusa
      : pick(productsBySection("tray")),
    source: "medusa",
  };
}

export async function getCatalogProducts(): Promise<{
  products: StorefrontProduct[];
  source: "medusa" | "fallback";
}> {
  const mapped = await getMedusaProducts();
  if (mapped) {
    return {
      products: mapped.filter((p) => !p.exampleOnly),
      source: "medusa",
    };
  }
  return {
    products: PRODUCTS.filter((p) => !p.exampleOnly).map(asFallback),
    source: "fallback",
  };
}

export async function getProductsByCategoryHandle(
  categoryHandle: string
): Promise<StorefrontProduct[]> {
  const { products } = await getCatalogProducts();
  return products.filter((p) => p.categoryHandle === categoryHandle);
}

/**
 * PDP lookup. When Medusa is configured, only return products that exist in
 * Medusa — never revive deleted local SKUs (e.g. former BYOB bars).
 */
export async function getStorefrontProduct(
  handle: string
): Promise<StorefrontProduct | null> {
  if (DELETED_HANDLES.has(handle)) return null;

  if (hasPublishableKey()) {
    const mapped = await getMedusaProducts();
    if (mapped) {
      return mapped.find((p) => p.handle === handle) || null;
    }
    // Medusa configured but unreachable — do not fall back to local PDP data.
    return null;
  }

  const local = PRODUCTS.find((p) => p.handle === handle && !p.exampleOnly);
  return local ? asFallback(local) : null;
}

export async function listProductHandles(): Promise<string[]> {
  const mapped = await getMedusaProducts();
  if (mapped?.length) {
    return mapped.map((p) => p.handle).filter((h) => !DELETED_HANDLES.has(h));
  }
  if (hasPublishableKey()) return [];
  return PRODUCTS.filter((p) => !p.exampleOnly).map((p) => p.handle);
}

export function withLocalAssetPaths(product: ChoccorProduct): StorefrontProduct {
  return asFallback(product);
}
