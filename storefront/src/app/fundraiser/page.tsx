import { FundraiserExperience } from "@/components/fundraiser/FundraiserExperience";
import { FUNDRAISER_CONFIG } from "@/lib/fundraiserConfig";
import { getProductsByCategoryHandle } from "@/lib/medusa";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "Fundraiser",
  description:
    "Help Me Build My Dream — give any amount in CAD and optionally pick a free lifestyle thank-you gift from Choccor.",
  path: "/fundraiser/",
  image: "/apparel/poster-16x9.webp",
});

export default async function FundraiserPage() {
  const gifts = await getProductsByCategoryHandle(
    FUNDRAISER_CONFIG.lifestyleCategoryHandle
  );
  const selectable = gifts.filter((g) => Boolean(g.variantId));
  return <FundraiserExperience gifts={selectable.length ? selectable : gifts} />;
}
