"use client";

import Image from "next/image";
import Link from "next/link";
import { useSoftReveal } from "@/components/motion/useSoftReveal";
import { formatProductPrice } from "@/lib/pricing";
import { withBasePath } from "@/lib/paths";
import { SITE } from "@/lib/site";

const HELP_WAYS = [
  "Enjoy our delicious products",
  "Support a local dream",
  "Help CHOCCOR grow",
] as const;

const FEATURED = [
  {
    title: "Courtney Love's Peanut Punch",
    href: "/products/juice-peanut-punch/",
    image: "/products/juice-peanut-punch.webp",
    imageAlt: "Peanut Punch natural juice",
  },
  {
    title: "Berry Rush",
    href: "/products/juice-berry-rush/",
    image: "/products/juice-berry-rush.webp",
    imageAlt: "Berry Rush natural juice",
  },
  {
    title: "Avocado Boost",
    href: "/products/juice-avocado-boost/",
    image: "/products/juice-avocado-boost.webp",
    imageAlt: "Avocado Boost natural juice",
  },
  {
    title: "Build Your Own Chocolate Bar",
    href: "/build-a-box/",
    image: "/products/build-your-own-bar-milk.webp",
    imageAlt: "Build Your Own Chocolate Bar",
  },
] as const;

/** Cropped gift-box hero (share icon removed) — explicit size for LCP. */
const HERO_BOX = {
  src: "/fundraiser/gift-box.webp",
  width: 545,
  height: 983,
  alt: "Choccor Build Your Own chocolate gift box with CHOCCOR tag and ribbon",
} as const;

export function FundraiserExperience() {
  const heroRef = useSoftReveal<HTMLElement>();
  const storyRef = useSoftReveal<HTMLElement>();
  const helpRef = useSoftReveal<HTMLElement>();
  const testimonialRef = useSoftReveal<HTMLElement>();
  const teamRef = useSoftReveal<HTMLElement>();
  const productsRef = useSoftReveal<HTMLElement>();
  const closeRef = useSoftReveal<HTMLElement>();
  const contactRef = useSoftReveal<HTMLElement>();

  return (
    <div className="border-b border-[var(--line)]">
      <section ref={heroRef} className="section-pad bg-cream">
        <div className="container-choc grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6 xl:col-span-5">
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
            <div className="mt-10 flex flex-wrap gap-3" data-reveal>
              <Link href="/products/" className="btn-primary">
                Shop the products
              </Link>
              <Link href="/contact/" className="btn-secondary">
                Contact Courtney
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-7" data-reveal>
            <figure className="mx-auto max-w-md overflow-hidden border border-[var(--line)] bg-cream-deep/50 p-3 sm:p-4 lg:ml-auto lg:mr-0 lg:max-w-lg">
              <Image
                src={withBasePath(HERO_BOX.src)}
                alt={HERO_BOX.alt}
                width={HERO_BOX.width}
                height={HERO_BOX.height}
                priority
                sizes="(max-width: 1024px) 90vw, 480px"
                className="h-auto w-full"
              />
              <figcaption className="mt-3 text-center text-[11px] tracking-[0.14em] text-muted uppercase">
                Your Chocolate. Your Toppings. Your Creation.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section
        ref={storyRef}
        className="section-pad border-t border-[var(--line)] bg-linen/50"
      >
        <div className="container-choc grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4" data-reveal>
            <p className="eyebrow">Courtney&apos;s words</p>
            <h2 className="display-lg mt-3">The dream is CHOCCOR</h2>
          </div>
          <blockquote
            className="lg:col-span-8 font-display text-2xl leading-relaxed text-charcoal sm:text-[1.75rem]"
            data-reveal
          >
            “I have worked hard, followed my passion and turned a dream into
            reality. That dream is CHOCCOR… a brand I hope to grow into something
            much bigger than chocolate.”
          </blockquote>
        </div>
      </section>

      <section
        ref={helpRef}
        className="section-pad border-t border-[var(--line)] bg-cream"
      >
        <div className="container-choc">
          <div className="max-w-2xl" data-reveal>
            <p className="eyebrow">How to help</p>
            <h2 className="display-lg mt-3">
              You can make a difference by simply buying a product
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Every purchase helps!
            </p>
          </div>
          <ol className="mt-12 grid gap-6 sm:grid-cols-3">
            {HELP_WAYS.map((way, i) => (
              <li
                key={way}
                data-reveal
                className="border-t border-[var(--line)] pt-5"
              >
                <p className="font-mono text-[11px] tracking-[0.2em] text-gold">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 font-display text-2xl leading-snug text-charcoal">
                  {way}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        ref={testimonialRef}
        className="section-pad border-t border-[var(--line)] bg-cream-soft/50"
      >
        <div className="container-choc max-w-3xl">
          <div data-reveal>
            <p className="eyebrow">Fundraising with Choccor</p>
            <p className="mt-3 font-display text-xl italic text-cocoa sm:text-2xl">
              Supporting Dreams, One Bar at a Time.
            </p>
          </div>
          <blockquote
            className="mt-10 border-l-2 border-gold/50 pl-6 sm:pl-8"
            data-reveal
          >
            <p className="font-display text-xl leading-relaxed text-charcoal sm:text-2xl">
              “Courtney and Choccor made fundraising easy, enjoyable, and
              successful for our son&apos;s soccer team. From accommodating our
              schedule and batch sizes to driving long distances for deliveries,
              he kept everything{" "}
              <em className="not-italic font-medium text-cocoa">
                super chill and stress-free
              </em>
              . He also brought great ideas to get the kids motivated while
              delivering chocolate bars everyone raved about. As a brand-new team
              manager, I couldn&apos;t have asked for a more generous, flexible,
              attentive, and delicious partner to help our team reach its goals.”
            </p>
            <footer className="mt-6 text-sm tracking-wide text-muted">
              — Team manager, youth soccer team
            </footer>
          </blockquote>
        </div>
      </section>

      <section
        ref={teamRef}
        className="section-pad border-t border-[var(--line)] bg-linen/40"
      >
        <div className="container-choc grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8" data-reveal>
            <p className="eyebrow">Teams &amp; schools</p>
            <h2 className="display-lg mt-3">
              Fundraising for your team or school?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Choccor works with teams and schools that want to raise funds by
              selling handmade chocolates. Reach out to Courtney to talk through
              what could work for your group — no promises on margins, prices, or
              amounts raised until details are confirmed together.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end" data-reveal>
            <Link href="/contact/" className="btn-primary">
              Contact Courtney
            </Link>
          </div>
        </div>
      </section>

      <section
        ref={productsRef}
        className="section-pad border-t border-[var(--line)] bg-cream-soft/40"
      >
        <div className="container-choc">
          <div className="max-w-xl" data-reveal>
            <p className="eyebrow">Featured</p>
            <h2 className="display-lg mt-3">Every purchase helps</h2>
            <p className="mt-3 text-sm text-muted">
              Real Choccor products from the storefront. Prices show{" "}
              {formatProductPrice()} until retail pricing is confirmed.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED.map((item) => (
              <article key={item.href} data-reveal className="group flex flex-col">
                <Link
                  href={item.href}
                  className="relative aspect-square overflow-hidden bg-cream-deep/40 focus-ring"
                >
                  <Image
                    src={withBasePath(item.image)}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </Link>
                <Link
                  href={item.href}
                  className="mt-4 font-display text-xl leading-tight text-charcoal transition hover:text-cocoa focus-ring rounded-sm sm:text-2xl"
                >
                  {item.title}
                </Link>
                <p className="mt-2 text-sm tracking-wide text-muted">
                  {formatProductPrice()}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-12" data-reveal>
            <Link href="/products/" className="btn-primary">
              Shop the products
            </Link>
          </div>
        </div>
      </section>

      <section
        ref={closeRef}
        className="section-pad border-t border-[var(--line)] bg-cream"
      >
        <div className="container-choc max-w-3xl text-center">
          <p
            className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-tight text-charcoal"
            data-reveal
          >
            Let&apos;s Build a Sweet Success Together!
          </p>
          <p
            className="mt-6 font-display text-xl italic text-cocoa sm:text-2xl"
            data-reveal
          >
            Support Local, Support CHOCCOR
          </p>
          <div
            className="mt-10 flex flex-wrap justify-center gap-3"
            data-reveal
          >
            <Link href="/products/" className="btn-primary">
              Shop the products
            </Link>
            <Link href="/contact/" className="btn-secondary">
              Contact Courtney
            </Link>
          </div>
        </div>
      </section>

      <section
        ref={contactRef}
        className="section-pad border-t border-[var(--line)] bg-linen/40"
      >
        <div className="container-choc grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow">Reach Courtney</p>
            <h2 className="display-lg mt-3">Contact</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Confirmed from Courtney&apos;s fundraiser flyer.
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
              <span className="label-caps text-muted">Facebook</span>
              <br />
              <a
                href={SITE.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block underline underline-offset-4 focus-ring rounded-sm"
              >
                {SITE.social.facebookHandle}
              </a>
            </li>
            <li data-reveal>
              <span className="label-caps text-muted">Instagram</span>
              <br />
              <span className="mt-1 inline-block">{SITE.social.instagramHandle}</span>
              <span className="ml-2 text-muted">(handle from flyer)</span>
            </li>
            <li data-reveal>
              <span className="label-caps text-muted">TikTok</span>
              <br />
              <span className="mt-1 inline-block">{SITE.social.tiktokHandle}</span>
              <span className="ml-2 text-muted">(handle from flyer)</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
