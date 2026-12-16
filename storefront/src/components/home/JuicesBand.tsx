"use client";

import Link from "next/link";
import { useSoftReveal } from "@/components/motion/useSoftReveal";
import { ProductTile } from "@/components/ui/ProductTile";
import type { StorefrontProduct } from "@/lib/medusa";

export function JuicesBand({ products }: { products: StorefrontProduct[] }) {
  const ref = useSoftReveal<HTMLElement>();
  if (!products.length) return null;

  return (
    <section
      id="drinks"
      ref={ref}
      className="section-pad border-b border-[var(--line)] bg-cream-soft/40"
    >
      <div className="container-choc">
        <div className="max-w-xl" data-reveal>
          <p className="eyebrow">Drinks</p>
          <h2 className="display-lg mt-3">Natural drinks</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Berry Rush, Avocado Boost, and Peanut Punch — from the Drinks
            collection.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
          {products.map((product, i) => (
            <ProductTile key={product.id} product={product} priority={i < 2} />
          ))}
        </div>
        <div data-reveal>
          <Link
            href="/shop/?category=drinks"
            className="btn-secondary mt-8 inline-flex"
          >
            View drinks
          </Link>
        </div>
      </div>
    </section>
  );
}
