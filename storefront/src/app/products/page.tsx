import { ShopExperience } from "@/components/shop/ShopExperience";
import { getCatalogProducts, listStoreCategories } from "@/lib/medusa";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

/** Keep /products/ as an alias of the shop collection for older links. */
export const metadata = pageMetadata({
  title: "Shop",
  description:
    "Shop Choccor handmade chocolates, bars, drinks, and lifestyle gifts.",
  path: "/products/",
  image: "/products/baileys-dream.webp",
});

export default async function ProductsAliasPage() {
  const [{ products }, categories] = await Promise.all([
    getCatalogProducts(),
    listStoreCategories(),
  ]);
  return <ShopExperience products={products} categories={categories} />;
}
