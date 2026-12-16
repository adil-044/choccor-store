import { HomeExperience } from "@/components/home/HomeExperience";
import { getHomepageCategoryTiles, getHomepageProducts } from "@/lib/medusa";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: SITE.fullName,
  description:
    "More than just chocolate — handmade gourmet chocolates and natural juices by Courtney Foreman.",
  path: "/",
  image: "/home/gift-box.webp",
});

export default async function HomePage() {
  const [{ featured, juices, tray, source }, categoryTiles] = await Promise.all([
    getHomepageProducts(),
    getHomepageCategoryTiles(),
  ]);

  return (
    <HomeExperience
      featured={featured}
      juices={juices}
      tray={tray}
      categoryTiles={categoryTiles}
      source={source}
    />
  );
}
