import { redirect } from "next/navigation";
import { placeOrder } from "@/lib/medusa/cart";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Confirming payment",
  description: "Finishing your Choccor order.",
  path: "/checkout/confirm/",
  noIndex: true,
});

/**
 * Stripe redirect return URL. Completes the Medusa cart when possible.
 */
export default async function CheckoutConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ payment_intent?: string; redirect_status?: string }>;
}) {
  const params = await searchParams;
  if (params.redirect_status === "succeeded" || params.payment_intent) {
    const result = await placeOrder();
    if (result.ok) {
      redirect(`/order/confirmed/?id=${encodeURIComponent(result.orderId)}`);
    }
  }

  redirect("/checkout/");
}
