"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CocoaSweep } from "@/components/motion/CocoaSweep";
import { BRAND } from "@/lib/catalog";
import { GIFT_BOX_HERO } from "@/lib/fundraiserCopy";
import { ensureGsap, prefersReducedMotion } from "@/lib/motion";
import { withBasePath } from "@/lib/paths";
import { SITE } from "@/lib/site";

/**
 * Cream editorial split hero — LCP image always painted.
 * Motion enhances after hydrate; text stays visible for LCP (no opacity:0 CSS).
 */
export function BrandHero() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    // Defer GSAP word-split until after LCP so the headline/image can paint first.
    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    const run = () => {
      if (cancelled || !root.current) return;
      const gsap = ensureGsap();
      ctx = gsap.context(() => {
      const headline = el.querySelector("[data-hero-headline]");
      if (headline) {
        const text = headline.textContent || "";
        headline.setAttribute("aria-label", text);
        headline.innerHTML = text
          .split(/(\s+)/)
          .map((part) =>
            /^\s+$/.test(part)
              ? part
              : `<span class="inline-block overflow-hidden align-bottom"><span class="hero-word inline-block will-change-transform">${part}</span></span>`
          )
          .join("");
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(
        el.querySelectorAll("[data-hero-brand]"),
        { y: 18, duration: 0.7, stagger: 0.06, clearProps: "transform" },
        0.05
      )
        .from(
          el.querySelectorAll(".hero-word"),
          { yPercent: 105, duration: 0.95, stagger: 0.04, clearProps: "transform" },
          0.12
        )
        .from(
          el.querySelectorAll("[data-hero-copy]"),
          { y: 16, duration: 0.7, clearProps: "transform" },
          "-=0.45"
        )
        .from(
          el.querySelectorAll("[data-hero-cta]"),
          { y: 14, duration: 0.6, stagger: 0.08, clearProps: "transform" },
          "-=0.35"
        );

      const photo = el.querySelector("[data-parallax-hero]");
      if (photo) {
        gsap.fromTo(
          photo,
          { scale: 1.08 },
          { scale: 1, duration: 1.45, ease: "power2.out" }
        );
        // Perceptible scrub parallax — parent clips overflow so the shift reads.
        gsap.to(photo, {
          yPercent: 16,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
      }, el);
    };

    const start = () => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(run, { timeout: 900 });
      } else {
        window.setTimeout(run, 200);
      }
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative border-b border-[var(--line)] bg-cream">
      <CocoaSweep />
      <div className="grid lg:grid-cols-2 lg:min-h-[min(88vh,46rem)]">
        <div className="relative z-[1] flex flex-col justify-center bg-cream px-5 py-10 sm:px-10 sm:py-20 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-xl lg:mx-0">
            <p data-hero-brand className="eyebrow">
              {SITE.fullName}
            </p>
            <h1
              data-hero-headline
              className="mt-4 font-display text-[clamp(2.35rem,6.5vw,4.75rem)] leading-[0.98] tracking-[-0.025em] text-charcoal sm:mt-5"
            >
              {SITE.tagline}
            </h1>
            <p
              data-hero-copy
              className="mt-4 hidden max-w-md text-base leading-relaxed text-muted sm:mt-6 sm:block sm:text-lg"
            >
              Handmade chocolates and natural juices by {BRAND.owner} — creating
              sweet and blissful treats to remind you it&apos;s never too late to
              live life to the fullest … one sweet moment at a time.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
              <Link
                href="/shop/"
                data-hero-cta
                className="btn-primary w-full sm:w-auto"
              >
                Shop chocolates
                <span className="text-gold" aria-hidden>
                  ❦
                </span>
              </Link>
              <Link
                href="/fundraiser/"
                data-hero-cta
                className="btn-secondary w-full sm:w-auto"
              >
                Support the fundraiser
              </Link>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden bg-cream-deep px-4 pb-8 pt-2 sm:px-6 sm:py-10 lg:min-h-full lg:px-8 lg:py-12">
          <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden>
            <div className="cocoa-sweep absolute -inset-y-20 -left-1/2 w-[70%] skew-x-[-16deg] bg-gradient-to-r from-transparent via-[rgba(176,138,79,0.5)] to-transparent mix-blend-soft-light" />
          </div>
          <div
            className="relative z-[1] mx-auto flex w-full max-w-md items-center justify-center lg:max-w-lg lg:min-h-full"
            data-parallax-hero
          >
            <Image
              src={withBasePath(GIFT_BOX_HERO.src)}
              alt={GIFT_BOX_HERO.alt}
              width={GIFT_BOX_HERO.width}
              height={GIFT_BOX_HERO.height}
              priority
              // Already a compressed webp — skip the optimizer round-trip on LCP.
              unoptimized
              sizes="(max-width: 640px) 70vw, (max-width: 1024px) 45vw, 28vw"
              className="h-auto w-full max-h-[min(38vh,18.5rem)] object-contain object-center sm:max-h-[min(60vh,30rem)] lg:max-h-[min(78vh,40rem)]"
              fetchPriority="high"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
