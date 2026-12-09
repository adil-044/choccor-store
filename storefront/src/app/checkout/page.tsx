import { CheckoutExperience } from "@/components/checkout/CheckoutExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Checkout",
  description: "Secure checkout for Choccor Gourmet Chocolates.",
  path: "/checkout/",
  noIndex: true,
});

export default function CheckoutPage() {
  return <CheckoutExperience />;
}
