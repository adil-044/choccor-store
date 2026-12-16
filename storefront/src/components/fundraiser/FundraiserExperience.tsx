"use client";

import Image from "next/image";
import Link from "next/link";
import {
  animate,
  m,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useSoftReveal } from "@/components/motion/useSoftReveal";
import { useCart } from "@/lib/cart";
import { FUNDRAISER_CONFIG } from "@/lib/fundraiserConfig";
import { donateToFundraiser } from "@/lib/medusa/fundraiser";
import type { StorefrontProduct } from "@/lib/medusa";
import { hasStripeKey } from "@/lib/public-env";
import { SITE } from "@/lib/site";

function clampAmount(value: number): number {
  const min = FUNDRAISER_CONFIG.minimumAmountCad;
  const max = FUNDRAISER_CONFIG.sliderMaxCad;
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value * 100) / 100));
}

function giftUnlocked(amount: number): boolean {
  const thresholds = FUNDRAISER_CONFIG.giftThresholds;
  if (!thresholds.length) return true;
  return amount >= Math.min(...thresholds.map((t) => t.amountCad));
}

export function FundraiserExperience({
  gifts,
}: {
  gifts: StorefrontProduct[];
}) {
  const router = useRouter();
  const { refresh } = useCart();
  const heroRef = useSoftReveal<HTMLElement>();
  const giveRef = useSoftReveal<HTMLElement>();
  const giftRef = useSoftReveal<HTMLElement>();
  const contactRef = useSoftReveal<HTMLElement>();

  const initialAmount: number = FUNDRAISER_CONFIG.quickPicksCad[1] ?? 10;
  const [amount, setAmount] = useState<number>(initialAmount);
  const [amountInput, setAmountInput] = useState(() => String(initialAmount));
  const [displayAmount, setDisplayAmount] = useState<number>(initialAmount);
  const [giftVariantId, setGiftVariantId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const stripeReady = hasStripeKey();
  const reduce = useReducedMotion();

  const amountMv = useMotionValue<number>(initialAmount);
  const initialProgress =
    (initialAmount - FUNDRAISER_CONFIG.minimumAmountCad) /
    Math.max(
      1,
      FUNDRAISER_CONFIG.sliderMaxCad - FUNDRAISER_CONFIG.minimumAmountCad
    );
  const progressSpring = useSpring(initialProgress, {
    stiffness: 260,
    damping: 28,
    mass: 0.8,
  });
  const [fillProgress, setFillProgress] = useState<number>(initialProgress);

  useMotionValueEvent(amountMv, "change", (v) => {
    setDisplayAmount(Math.round(v * 100) / 100);
  });
  useMotionValueEvent(progressSpring, "change", (v) => {
    setFillProgress(Math.min(1, Math.max(0, v)));
  });

  useEffect(() => {
    const progress =
      (amount - FUNDRAISER_CONFIG.minimumAmountCad) /
      Math.max(
        1,
        FUNDRAISER_CONFIG.sliderMaxCad - FUNDRAISER_CONFIG.minimumAmountCad
      );
    progressSpring.set(progress);
    if (reduce) {
      amountMv.set(amount);
      setDisplayAmount(amount);
      return;
    }
    const controls = animate(amountMv, amount, {
      type: "spring",
      stiffness: 220,
      damping: 28,
      mass: 0.7,
    });
    return () => controls.stop();
  }, [amount, amountMv, progressSpring, reduce]);

  const canChooseGift = giftUnlocked(amount) && gifts.length > 0;
  const selectedGift = useMemo(
    () => gifts.find((g) => g.variantId === giftVariantId) || null,
    [gifts, giftVariantId]
  );

  function applyAmount(next: number, opts?: { snapInput?: boolean }) {
    const clamped = clampAmount(next);
    setAmount(clamped);
    if (opts?.snapInput !== false) setAmountInput(String(clamped));
    setError(null);
    if (!giftUnlocked(clamped)) setGiftVariantId(null);
  }

  function onSubmit() {
    setError(null);
    if (!stripeReady) return;
    if (amount < FUNDRAISER_CONFIG.minimumAmountCad) {
      setError(`Please choose at least CA$${FUNDRAISER_CONFIG.minimumAmountCad}.`);
      return;
    }
    if (giftVariantId && !canChooseGift) {
      setError("That gift isn’t available for this amount yet.");
      return;
    }

    startTransition(() => {
      void (async () => {
        const result = await donateToFundraiser({
          amountCad: amount,
          giftVariantId: canChooseGift ? giftVariantId : null,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        await refresh();
        router.push("/checkout/");
      })();
    });
  }

  return (
    <div className="border-b border-[var(--line)]">
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[var(--line)]"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(176,138,79,0.18),transparent_55%),radial-gradient(ellipse_at_90%_40%,rgba(74,44,26,0.08),transparent_50%)]"
          aria-hidden
        />
        <div className="container-choc section-pad relative max-w-3xl">
          <p className="eyebrow" data-reveal>
            Fundraiser
          </p>
          <h1 className="display-xl mt-4" data-reveal>
            Help Me Build My Dream
          </h1>
          <p
            className="mt-5 font-display text-2xl italic leading-snug text-cocoa/85 sm:text-3xl"
            data-reveal
          >
            More Than Chocolate… A Dream. A Journey. A Future.
          </p>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted" data-reveal>
            Choose any amount in Canadian dollars. If you like, pick a free
            lifestyle thank-you gift from the options below — real products from
            our shop when they&apos;re available.
          </p>
        </div>
      </section>

      <section ref={giveRef} className="section-pad bg-cream">
        <div className="container-choc grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow">Your gift</p>
            <h2 className="display-lg mt-3">Give what you want</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Minimum CA${FUNDRAISER_CONFIG.minimumAmountCad}. Your donation is
              added to the cart and paid through the same Stripe checkout as the
              rest of the shop.
            </p>
            {FUNDRAISER_CONFIG.giftThresholds.length > 0 && (
              <ul className="mt-6 space-y-2 text-sm text-muted">
                {FUNDRAISER_CONFIG.giftThresholds.map((t) => (
                  <li key={t.amountCad}>
                    From CA${t.amountCad}: {t.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7" data-reveal>
            <div className="space-y-8">
              <div>
                <label
                  htmlFor="fundraiser-amount"
                  className="label-caps text-muted"
                >
                  Amount (CAD)
                </label>
                <div className="mt-3 flex flex-wrap items-end gap-4">
                  <p
                    className="font-display text-5xl tabular-nums leading-none text-cocoa"
                    aria-live="polite"
                  >
                    <span className="mr-1 text-3xl text-cocoa/70">CA$</span>
                    {displayAmount % 1
                      ? displayAmount.toFixed(2)
                      : Math.round(displayAmount)}
                  </p>
                  <input
                    id="fundraiser-amount"
                    type="number"
                    inputMode="decimal"
                    min={FUNDRAISER_CONFIG.minimumAmountCad}
                    max={FUNDRAISER_CONFIG.sliderMaxCad}
                    step="1"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    onBlur={() => applyAmount(Number(amountInput))}
                    className="field-input max-w-[8.5rem] font-display text-xl tabular-nums"
                    aria-label="Edit amount"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="fundraiser-slider"
                  className="label-caps text-muted"
                >
                  Adjust
                </label>
                <div className="relative mt-5">
                  <input
                    id="fundraiser-slider"
                    type="range"
                    min={FUNDRAISER_CONFIG.minimumAmountCad}
                    max={FUNDRAISER_CONFIG.sliderMaxCad}
                    step="1"
                    value={amount}
                    onChange={(e) =>
                      applyAmount(Number(e.target.value), { snapInput: true })
                    }
                    className="absolute inset-0 z-[2] h-8 w-full cursor-pointer opacity-0"
                  />
                  <div className="relative h-2 rounded-full bg-cream-deep">
                    <m.div
                      className="absolute inset-y-0 left-0 rounded-full bg-gold/85"
                      style={{ width: `${fillProgress * 100}%` }}
                    />
                    <m.div
                      className="absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-cream bg-cocoa shadow-md"
                      style={{ left: `calc(${fillProgress * 100}% - 10px)` }}
                    />
                  </div>
                </div>
                <div className="mt-2 flex justify-between text-[11px] tracking-wide text-muted">
                  <span>CA${FUNDRAISER_CONFIG.minimumAmountCad}</span>
                  <span>CA${FUNDRAISER_CONFIG.sliderMaxCad}</span>
                </div>
              </div>

              <div>
                <p className="label-caps text-muted">Quick picks</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {FUNDRAISER_CONFIG.quickPicksCad.map((chip) => (
                    <m.button
                      key={chip}
                      type="button"
                      data-active={amount === chip}
                      className="option-card !rounded-md !px-3 !py-2 text-[11px] uppercase tracking-[0.16em]"
                      onClick={() => applyAmount(chip)}
                      whileTap={reduce ? undefined : { scale: 0.94 }}
                      whileHover={reduce ? undefined : { y: -2 }}
                      transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    >
                      CA${chip}
                    </m.button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={giftRef}
        className="section-pad border-t border-[var(--line)] bg-linen/40"
      >
        <div className="container-choc">
          <div className="max-w-2xl" data-reveal>
            <p className="eyebrow">Thank-you gift</p>
            <h2 className="display-lg mt-3">Pick a lifestyle gift</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Optional. Gifts come from our Lifestyle collection — mug, t-shirt,
              keychain, and other pieces when they&apos;re listed in the shop.
            </p>
          </div>

          {!gifts.length ? (
            <div
              className="mt-12 max-w-xl border-t border-[var(--line)] pt-8"
              data-reveal
            >
              <p className="font-display text-2xl text-charcoal">
                Lifestyle gifts are being prepared
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                When Courtney adds products to the Lifestyle category, they will
                appear here with their real names and photos. You can still give
                any amount today.
              </p>
            </div>
          ) : !canChooseGift ? (
            <p className="mt-10 text-sm text-muted" data-reveal>
              Increase your amount to unlock a thank-you gift.
            </p>
          ) : (
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gifts.map((gift) => {
                const active = gift.variantId === giftVariantId;
                const disabled = !gift.variantId;
                return (
                  <li key={gift.id} data-reveal>
                    <button
                      type="button"
                      disabled={disabled}
                      data-active={active}
                      onClick={() =>
                        setGiftVariantId(
                          active ? null : gift.variantId || null
                        )
                      }
                      className="option-card group flex h-full w-full flex-col overflow-hidden !rounded-none !p-0 text-left disabled:opacity-50"
                    >
                      <span className="relative aspect-square w-full overflow-hidden bg-cream-deep/40">
                        <Image
                          src={gift.image}
                          alt={gift.imageAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="flex flex-1 flex-col px-4 py-4">
                        <span className="font-display text-xl leading-snug text-charcoal">
                          {gift.title}
                        </span>
                        <span className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted">
                          {active ? "Selected · Free" : "Free with donation"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {selectedGift && (
            <p className="mt-6 text-sm text-muted" data-reveal>
              Selected: {selectedGift.title}
            </p>
          )}

          <div className="mt-12 max-w-xl space-y-4" data-reveal>
            {!stripeReady ? (
              <p className="rounded-sm border border-[var(--line)] bg-cream-deep/30 px-4 py-5 text-sm leading-relaxed text-muted">
                Online payment coming soon. Your details stay with us — please
                contact Courtney to give in the meantime, or check back shortly.
              </p>
            ) : (
              <button
                type="button"
                className="btn-primary"
                disabled={pending}
                onClick={onSubmit}
              >
                {pending
                  ? "Adding to cart…"
                  : `Continue to checkout · CA$${amount.toFixed(amount % 1 ? 2 : 0)}`}
              </button>
            )}
            {error && (
              <p className="text-sm text-terracotta" role="alert">
                {error}
              </p>
            )}
            <p className="text-sm text-muted">
              Prefer to shop instead?{" "}
              <Link href="/shop/" className="underline underline-offset-4">
                Browse the collection
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section
        ref={contactRef}
        className="section-pad border-t border-[var(--line)] bg-cream"
      >
        <div className="container-choc grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow">Reach Courtney</p>
            <h2 className="display-lg mt-3">Questions?</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              For team or school fundraising, or anything else about this page,
              get in touch.
            </p>
          </div>
          <ul className="space-y-5 text-sm text-charcoal/90 lg:col-span-7">
            <li data-reveal>
              <span className="label-caps text-muted">Phone</span>
              <br />
              <a
                href={SITE.phoneHref}
                className="mt-1 inline-block font-display text-2xl text-charcoal underline-offset-4 hover:underline focus-ring rounded-sm"
              >
                {SITE.phone}
              </a>
            </li>
            <li data-reveal>
              <span className="label-caps text-muted">Email</span>
              <br />
              <a
                href={SITE.emailHref}
                className="mt-1 inline-block font-display text-2xl text-charcoal underline-offset-4 hover:underline focus-ring rounded-sm"
              >
                {SITE.email}
              </a>
            </li>
            <li data-reveal>
              <Link href="/contact/" className="btn-secondary mt-2 inline-flex">
                Contact form
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
