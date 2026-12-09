import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Order confirmed",
  description: "Thank you for your Choccor order.",
  path: "/order/confirmed/",
  noIndex: true,
});

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad max-w-2xl">
        <p className="eyebrow">Thank you</p>
        <h1 className="display-lg mt-3">Order confirmed</h1>
        <p className="mt-5 text-base leading-relaxed text-muted">
          We received your order
          {id ? (
            <>
              {" "}
              <span className="text-charcoal">#{id}</span>
            </>
          ) : null}
          . A confirmation email is on its way if Medusa notifications are
          enabled. Questions? Reach Courtney anytime.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/shop/" className="btn-primary w-auto">
            Keep shopping
            <span className="text-gold" aria-hidden>
              ❦
            </span>
          </Link>
          <Link href="/contact/" className="btn-secondary">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
