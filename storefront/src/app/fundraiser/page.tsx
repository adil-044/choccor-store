import { FundraiserExperience } from "@/components/fundraiser/FundraiserExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Fundraiser",
  description:
    "Help Me Build My Dream — More Than Chocolate… A Dream. A Journey. A Future. Support Choccor by buying a product. Fundraising for teams and schools welcome.",
  path: "/fundraiser/",
  image: "/products/build-your-own-bar-milk.webp",
});

export default function FundraiserPage() {
  return <FundraiserExperience />;
}
