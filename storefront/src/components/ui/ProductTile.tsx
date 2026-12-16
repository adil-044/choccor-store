"use client";

import Image from "next/image";
import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { StorefrontProduct } from "@/lib/medusa";
import { collectionLabel } from "@/lib/catalog";
import { formatProductPrice } from "@/lib/pricing";

export function ProductTile({
  product,
  priority = false,
  showQuickAdd = true,
  compactMeta = false,
}: {
  product: StorefrontProduct;
  priority?: boolean;
  showQuickAdd?: boolean;
  compactMeta?: boolean;
}) {
  const { addProduct } = useCart();
  const [busy, setBusy] = useState(false);
  const reduce = useReducedMotion();
  const canAdd = showQuickAdd && !product.exampleOnly && product.canAddToCart;

  return (
    <m.article
      layout={!reduce}
      data-reveal
      data-reveal-item
      className="group flex h-full flex-col"
      // Stable product.id keys mean only newcomers mount — safe to fade them in.
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={`/products/${product.handle}/`}
        className="relative aspect-square w-full overflow-hidden bg-cream-deep/40 focus-ring"
      >
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          priority={priority}
          data-parallax-shot
        />
        {canAdd && (
          <span className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 md:block">
            <span className="inline-block rounded-sm bg-cream/95 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-charcoal shadow-sm">
              Quick view
            </span>
          </span>
        )}
      </Link>
      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <p className="label-caps text-[10px]">{collectionLabel(product)}</p>
        <Link
          href={`/products/${product.handle}/`}
          className={`mt-1 font-display leading-tight text-charcoal transition hover:text-cocoa focus-ring rounded-sm sm:text-2xl ${
            compactMeta
              ? "line-clamp-2 min-h-[2.6em] text-xl sm:min-h-[2.5em]"
              : "text-xl"
          }`}
        >
          {product.title}
        </Link>
        {!compactMeta && product.subtitle && (
          <p className="mt-1 text-sm italic text-muted">{product.subtitle}</p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-sm tracking-wide text-muted">
            {formatProductPrice(product.priceAmount, product.currencyCode)}
          </p>
          {canAdd ? (
            <button
              type="button"
              disabled={busy}
              className="translate-y-1 text-[11px] uppercase tracking-[0.16em] text-accent underline-offset-4 opacity-0 transition duration-300 hover:underline focus-ring rounded-sm group-hover:translate-y-0 group-hover:opacity-100 disabled:opacity-50 motion-reduce:translate-y-0 motion-reduce:opacity-100"
              onClick={async () => {
                setBusy(true);
                await addProduct({
                  handle: product.handle,
                  title: product.title,
                  image: product.image,
                  variantId: product.variantId,
                });
                setBusy(false);
              }}
            >
              {busy ? "…" : "Add"}
            </button>
          ) : null}
        </div>
      </div>
    </m.article>
  );
}
