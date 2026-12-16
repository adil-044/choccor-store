"use client";

import Link from "next/link";
import { useSoftReveal } from "@/components/motion/useSoftReveal";

export function FundraiserBand() {
  const ref = useSoftReveal<HTMLElement>();

  return (
    <section
      id="fundraiser"
      ref={ref}
      className="section-pad border-b border-[var(--line)] bg-linen/60"
    >
      <div className="container-choc grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7" data-reveal>
          <p className="eyebrow">Support local</p>
          <h2 className="display-lg mt-3">Help Me Build My Dream</h2>
          <p className="mt-4 max-w-xl font-display text-xl italic leading-snug text-cocoa/80 sm:text-2xl">
            More Than Chocolate… A Dream. A Journey. A Future.
          </p>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">
            Give any amount you choose in Canadian dollars. When lifestyle gifts
            are listed in the shop, you can pick one as a thank-you.
          </p>
        </div>
        <div
          className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end"
          data-reveal
        >
          <Link href="/fundraiser/" className="btn-primary">
            Give what you want
          </Link>
          <Link href="/shop/" className="btn-secondary">
            Shop the collection
          </Link>
        </div>
      </div>
    </section>
  );
}
