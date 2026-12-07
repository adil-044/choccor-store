"use client";

import Link from "next/link";
import { useSoftReveal } from "@/components/motion/useSoftReveal";
import { TEAM_TESTIMONIAL } from "@/lib/fundraiserCopy";

function emphasizedQuote(quote: string, phrase: string) {
  const idx = quote.indexOf(phrase);
  if (idx < 0) return quote;
  return (
    <>
      {quote.slice(0, idx)}
      <em className="not-italic font-medium text-cocoa">{phrase}</em>
      {quote.slice(idx + phrase.length)}
    </>
  );
}

/** Soccer team manager pull-quote — homepage placement below the hero. */
export function HomeTestimonialBand() {
  const ref = useSoftReveal<HTMLElement>();
  const { eyebrow, tagline, quote, emphasize, attribution } = TEAM_TESTIMONIAL;

  return (
    <section
      ref={ref}
      className="section-pad border-b border-[var(--line)] bg-cream-soft/50"
    >
      <div className="container-choc max-w-3xl">
        <div data-reveal>
          <p className="eyebrow">{eyebrow}</p>
          <p className="mt-3 font-display text-xl italic text-cocoa sm:text-2xl">
            {tagline}
          </p>
        </div>
        <blockquote
          className="mt-10 border-l-2 border-gold/50 pl-6 sm:pl-8"
          data-reveal
        >
          <p className="font-display text-xl leading-relaxed text-charcoal sm:text-2xl">
            “{emphasizedQuote(quote, emphasize)}”
          </p>
          <footer className="mt-6 text-sm tracking-wide text-muted">
            — {attribution}
          </footer>
        </blockquote>
        <p className="mt-8" data-reveal>
          <Link
            href="/fundraiser/"
            className="text-sm tracking-wide text-charcoal underline-offset-4 transition hover:underline focus-ring rounded-sm"
          >
            Fundraising with Choccor
          </Link>
        </p>
      </div>
    </section>
  );
}
