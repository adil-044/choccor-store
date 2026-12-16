import { withBasePath } from "@/lib/paths";
import {
  categoryLabelFromHandle,
  KNOWN_CATEGORY_HANDLES,
  listStoreCategories,
  type StoreCategory,
} from "./categories";
import { getCatalogProducts, type StorefrontProduct } from "./products";

export type HomepageCategoryTile = {
  handle: string;
  label: string;
  copy: string;
  href: string;
  image: string | null;
  imageAlt: string;
  /** When true, render a typographic card instead of a photo. */
  typographic: boolean;
};

const COPY_BY_HANDLE: Record<string, string> = {
  chocolates: "Named pieces from Courtney's kitchen",
  bars: "Handmade chocolate bars",
  drinks: "Berry Rush, Avocado Boost, Peanut Punch",
  lifestyle: "Apparel and thank-you gifts",
};

const FALLBACK_PHOTOS: Record<
  string,
  { image: string; imageAlt: string } | null
> = {
  chocolates: {
    image: "/products/baileys-dream.webp",
    imageAlt: "Baileys Dream chocolate on cream studio background",
  },
  bars: {
    image: "/products/pistachio-almond-bar.webp",
    imageAlt: "Pistachio and almond chocolate bar",
  },
  drinks: {
    image: "/products/juice-berry-rush.webp",
    imageAlt: "Berry Rush natural juice",
  },
  // Real apparel photo when Lifestyle has no Medusa products yet.
  lifestyle: {
    image: "/apparel/tee-black.webp",
    imageAlt: "Choccor black t-shirt",
  },
};

function pickProductPhoto(
  handle: string,
  products: StorefrontProduct[]
): { image: string; imageAlt: string } | null {
  const inCategory = products.filter(
    (p) => !p.exampleOnly && p.categoryHandle === handle && Boolean(p.image)
  );
  const preferred =
    inCategory.find((p) => p.featured) ||
    inCategory.find((p) => /tee|shirt|mug|keychain|apparel/i.test(p.handle)) ||
    inCategory[0];
  if (preferred) {
    return { image: preferred.image, imageAlt: preferred.imageAlt || preferred.title };
  }
  const fallback = FALLBACK_PHOTOS[handle];
  if (fallback) {
    return {
      image: withBasePath(fallback.image),
      imageAlt: fallback.imageAlt,
    };
  }
  return null;
}

function orderCategories(categories: StoreCategory[]): StoreCategory[] {
  const byHandle = new Map(categories.map((c) => [c.handle, c]));
  const ordered: StoreCategory[] = [];
  for (const handle of KNOWN_CATEGORY_HANDLES) {
    const hit = byHandle.get(handle);
    if (hit) ordered.push(hit);
    else {
      ordered.push({
        id: `fallback_${handle}`,
        name: categoryLabelFromHandle(handle) || handle,
        handle,
      });
    }
  }
  // Keep known four for the homepage carousel; extra Medusa categories stay in shop nav.
  return ordered;
}

export async function getHomepageCategoryTiles(): Promise<HomepageCategoryTile[]> {
  const [categories, { products }] = await Promise.all([
    listStoreCategories(),
    getCatalogProducts(),
  ]);

  return orderCategories(categories).map((cat) => {
    const photo = pickProductPhoto(cat.handle, products);
    const typographic = !photo;
    return {
      handle: cat.handle,
      label: cat.name || cat.handle,
      copy: COPY_BY_HANDLE[cat.handle] || "Explore the collection",
      href: `/shop/?category=${encodeURIComponent(cat.handle)}`,
      image: photo?.image ?? null,
      imageAlt: photo?.imageAlt ?? cat.name,
      typographic,
    };
  });
}
