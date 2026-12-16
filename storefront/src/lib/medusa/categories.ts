import { unstable_cache } from "next/cache";
import { hasPublishableKey, medusa } from "./client";

export type StoreCategory = {
  id: string;
  name: string;
  handle: string;
  description?: string | null;
  rank?: number | null;
};

/** Known category handles Courtney is organizing toward. */
export const KNOWN_CATEGORY_HANDLES = [
  "chocolates",
  "bars",
  "drinks",
  "lifestyle",
] as const;

const FALLBACK_CATEGORIES: StoreCategory[] = [
  { id: "fallback_chocolates", name: "Chocolates", handle: "chocolates" },
  { id: "fallback_bars", name: "Bars", handle: "bars" },
  { id: "fallback_drinks", name: "Drinks", handle: "drinks" },
  { id: "fallback_lifestyle", name: "Lifestyle", handle: "lifestyle" },
];

async function fetchCategories(): Promise<StoreCategory[]> {
  if (!hasPublishableKey()) return FALLBACK_CATEGORIES;
  try {
    const res = await medusa.store.category.list({
      limit: 50,
      fields: "id,name,handle,description,rank",
    });
    const list = ((res.product_categories || []) as StoreCategory[])
      .filter((c) => Boolean(c.handle))
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || a.name.localeCompare(b.name));
    return list.length ? list : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export const listStoreCategories = unstable_cache(
  fetchCategories,
  ["medusa-product-categories"],
  { revalidate: 60, tags: ["categories"] }
);

export function categoryLabelFromHandle(handle?: string | null): string | null {
  if (!handle) return null;
  const known: Record<string, string> = {
    chocolates: "Chocolates",
    bars: "Bars",
    drinks: "Drinks",
    lifestyle: "Lifestyle",
  };
  return known[handle] || null;
}
