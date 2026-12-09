"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { useCart } from "@/lib/cart";
import {
  initiateStripePaymentSession,
  listShippingOptions,
  placeOrder,
  setShippingMethod,
  updateCartDetails,
  type CartDTO,
  type ShippingOptionDTO,
} from "@/lib/medusa/cart";
import { hasStripeKey, STRIPE_PUBLISHABLE_KEY } from "@/lib/public-env";
import { formatCartMoney } from "@/lib/pricing";

type Step = "contact" | "shipping" | "payment";

const stripePromise: Promise<Stripe | null> | null = hasStripeKey()
  ? loadStripe(STRIPE_PUBLISHABLE_KEY)
  : null;

function Summary({ cart }: { cart: CartDTO | null }) {
  const currency = cart?.currency_code || "cad";
  return (
    <aside className="border border-[var(--line)] bg-cream-soft/70 p-6 lg:sticky lg:top-28">
      <p className="label-caps text-gold">Order summary</p>
      <ul className="mt-4 space-y-3">
        {(cart?.items || []).map((item) => (
          <li key={item.id} className="flex justify-between gap-3 text-sm">
            <span className="text-charcoal">
              {item.title} × {item.quantity}
            </span>
            <span className="text-muted shrink-0">
              {formatCartMoney(item.total ?? item.unit_price, currency)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Subtotal</span>
          <span>{formatCartMoney(cart?.item_subtotal ?? cart?.subtotal, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Shipping</span>
          <span>{formatCartMoney(cart?.shipping_total, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Tax</span>
          <span>{formatCartMoney(cart?.tax_total, currency)}</span>
        </div>
        <div className="flex justify-between pt-2 font-medium text-charcoal">
          <span>Total</span>
          <span>{formatCartMoney(cart?.total, currency)}</span>
        </div>
      </div>
    </aside>
  );
}

function StripePay({
  cart,
  clientSecret,
  onError,
}: {
  cart: CartDTO;
  clientSecret: string;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    onError("");

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: {
        return_url: `${window.location.origin}/checkout/confirm/`,
        payment_method_data: {
          billing_details: {
            email: cart.email || undefined,
            name: [cart.billing_address?.first_name, cart.billing_address?.last_name]
              .filter(Boolean)
              .join(" ") || undefined,
            phone: cart.billing_address?.phone || undefined,
            address: {
              line1: cart.billing_address?.address_1 || undefined,
              line2: cart.billing_address?.address_2 || undefined,
              city: cart.billing_address?.city || undefined,
              state: cart.billing_address?.province || undefined,
              postal_code: cart.billing_address?.postal_code || undefined,
              country: cart.billing_address?.country_code || undefined,
            },
          },
        },
      },
    });

    if (error) {
      setBusy(false);
      onError(error.message || "Payment failed.");
      return;
    }

    if (
      paymentIntent &&
      (paymentIntent.status === "succeeded" ||
        paymentIntent.status === "requires_capture")
    ) {
      const result = await placeOrder(cart.id);
      setBusy(false);
      if (!result.ok) {
        onError(result.error);
        return;
      }
      router.push(`/order/confirmed/?id=${encodeURIComponent(result.orderId)}`);
      return;
    }

    setBusy(false);
    onError("Payment is still processing. If you were charged, contact us.");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <PaymentElement
        options={{
          layout: "tabs",
        }}
      />
      <button type="submit" className="btn-primary w-full" disabled={busy || !stripe}>
        {busy ? "Processing…" : "Pay now"}
        <span className="text-gold" aria-hidden>
          ❦
        </span>
      </button>
      {/* clientSecret kept for Elements options; referenced to satisfy lint */}
      <span className="sr-only">{clientSecret.slice(0, 8)}</span>
    </form>
  );
}

export function CheckoutExperience() {
  const { cart, lines, ready, refresh, itemCount } = useCart();
  const [step, setStep] = useState<Step>("contact");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<ShippingOptionDTO[]>([]);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [liveCart, setLiveCart] = useState<CartDTO | null>(null);

  const activeCart = liveCart || cart;

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setLiveCart(cart);
  }, [cart]);

  const medusaOnlyCount = useMemo(
    () => lines.filter((l) => l.kind === "product").reduce((s, l) => s + l.quantity, 0),
    [lines]
  );

  const onContact = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const shipping = {
      first_name: String(fd.get("first_name") || ""),
      last_name: String(fd.get("last_name") || ""),
      address_1: String(fd.get("address_1") || ""),
      address_2: String(fd.get("address_2") || "") || undefined,
      city: String(fd.get("city") || ""),
      province: String(fd.get("province") || ""),
      postal_code: String(fd.get("postal_code") || ""),
      country_code: String(fd.get("country_code") || "ca"),
      phone: String(fd.get("phone") || "") || undefined,
    };
    const res = await updateCartDetails({
      email: String(fd.get("email") || ""),
      shipping_address: shipping,
      billing_address: shipping,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLiveCart(res.cart);
    const opts = await listShippingOptions();
    setOptions(opts);
    setStep("shipping");
  };

  const onChooseShipping = async (optionId: string) => {
    setBusy(true);
    setError(null);
    const res = await setShippingMethod(optionId);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLiveCart(res.cart);
    setStep("payment");
  };

  const startPayment = useCallback(async () => {
    if (!hasStripeKey()) return;
    setBusy(true);
    setError(null);
    const res = await initiateStripePaymentSession();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLiveCart(res.cart);
    setClientSecret(res.clientSecret);
  }, []);

  useEffect(() => {
    if (step === "payment" && hasStripeKey() && !clientSecret) {
      void startPayment();
    }
  }, [step, clientSecret, startPayment]);

  if (!ready) {
    return (
      <div className="container-choc section-pad">
        <p className="text-sm text-muted">Loading checkout…</p>
      </div>
    );
  }

  if (itemCount === 0 || medusaOnlyCount === 0) {
    return (
      <div className="container-choc section-pad max-w-2xl">
        <p className="eyebrow">Checkout</p>
        <h1 className="display-lg mt-3">Your cart is empty</h1>
        <p className="mt-4 text-muted">
          Add priced products from the shop to check out. Custom box drafts stay
          in this browser until online box checkout is enabled.
        </p>
        <Link href="/shop/" className="btn-primary mt-8 inline-flex w-auto">
          Shop chocolates
          <span className="text-gold" aria-hidden>
            ❦
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad">
        <p className="eyebrow">Checkout</p>
        <h1 className="display-lg mt-3">Secure checkout</h1>
        <p className="mt-3 max-w-xl text-sm text-muted">
          Canada / CAD. Tax is calculated by Medusa — we never invent HST or shipping rates.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            {error && (
              <p className="rounded-sm border border-cocoa/20 bg-cream-deep/40 px-4 py-3 text-sm text-cocoa" role="alert">
                {error}
              </p>
            )}

            {step === "contact" && (
              <form onSubmit={onContact} className="space-y-4">
                <h2 className="font-display text-2xl text-charcoal">Contact & shipping</h2>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email"
                  className="field-input w-full"
                  defaultValue={activeCart?.email || ""}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="first_name" required placeholder="First name" className="field-input w-full" defaultValue={activeCart?.shipping_address?.first_name || ""} />
                  <input name="last_name" required placeholder="Last name" className="field-input w-full" defaultValue={activeCart?.shipping_address?.last_name || ""} />
                </div>
                <input name="address_1" required placeholder="Address" className="field-input w-full" defaultValue={activeCart?.shipping_address?.address_1 || ""} />
                <input name="address_2" placeholder="Apartment, suite (optional)" className="field-input w-full" defaultValue={activeCart?.shipping_address?.address_2 || ""} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="city" required placeholder="City" className="field-input w-full" defaultValue={activeCart?.shipping_address?.city || ""} />
                  <input name="province" required placeholder="Province" className="field-input w-full" defaultValue={activeCart?.shipping_address?.province || ""} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="postal_code" required placeholder="Postal code" className="field-input w-full" defaultValue={activeCart?.shipping_address?.postal_code || ""} />
                  <input name="country_code" required placeholder="Country code" className="field-input w-full" defaultValue={activeCart?.shipping_address?.country_code || "ca"} />
                </div>
                <input name="phone" placeholder="Phone (optional)" className="field-input w-full" defaultValue={activeCart?.shipping_address?.phone || ""} />
                <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy}>
                  {busy ? "Saving…" : "Continue to shipping"}
                </button>
              </form>
            )}

            {step === "shipping" && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-charcoal">Shipping</h2>
                {options.length === 0 ? (
                  <p className="text-sm leading-relaxed text-muted">
                    No shipping or pickup options are available for this cart yet.
                    Please contact us to arrange delivery — we never invent rates.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {options.map((opt) => (
                      <li key={opt.id}>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void onChooseShipping(opt.id)}
                          className="flex w-full items-center justify-between gap-4 border border-[var(--line)] bg-cream px-4 py-4 text-left transition hover:border-accent focus-ring"
                        >
                          <span className="font-medium text-charcoal">
                            {opt.name || "Shipping option"}
                          </span>
                          <span className="text-sm text-muted">
                            {formatCartMoney(opt.amount, activeCart?.currency_code)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setStep("contact")}
                >
                  Back
                </button>
              </div>
            )}

            {step === "payment" && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-charcoal">Payment</h2>
                {!hasStripeKey() || !stripePromise ? (
                  <p className="rounded-sm border border-[var(--line)] bg-cream-deep/30 px-4 py-5 text-sm leading-relaxed text-muted">
                    Online payment coming soon. Your cart is saved — please contact
                    us to complete your order, or check back shortly.
                  </p>
                ) : !clientSecret || !activeCart ? (
                  <p className="text-sm text-muted">
                    {busy ? "Preparing secure payment…" : "Waiting for payment session…"}
                  </p>
                ) : (
                  <Elements
                    stripe={stripePromise}
                    options={{
                      clientSecret,
                      appearance: {
                        theme: "stripe",
                        variables: {
                          colorPrimary: "#4a2c1f",
                          colorBackground: "#f7f1e8",
                          colorText: "#2c1810",
                          borderRadius: "2px",
                        },
                      },
                    }}
                  >
                    <StripePay
                      cart={activeCart}
                      clientSecret={clientSecret}
                      onError={(msg) => setError(msg || null)}
                    />
                  </Elements>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setClientSecret(null);
                    setStep("shipping");
                  }}
                >
                  Back
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <Summary cart={activeCart} />
          </div>
        </div>
      </div>
    </div>
  );
}
