import { ShopExperience } from "@/components/shop/ShopExperience";
import { getCatalogProducts, listStoreCategories } from "@/lib/medusa";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "Shop",
  description:
    "Shop Choccor handmade chocolates, bars, drinks, and lifestyle gifts.",
  path: "/shop/",
  image: "/products/baileys-dream.webp",
});

export default async function ShopPage() {
  const [{ products }, categories] = await Promise.all([
    getCatalogProducts(),
    listStoreCategories(),
  ]);
  return <ShopExperience products={products} categories={categories} />;
}
