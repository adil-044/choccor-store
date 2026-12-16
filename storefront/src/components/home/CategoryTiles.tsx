"use client";

import Image from "next/image";
import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useSoftReveal } from "@/components/motion/useSoftReveal";
import type { HomepageCategoryTile } from "@/lib/medusa/categoryTiles";

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={dir === "prev" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CategoryTiles({ tiles }: { tiles: HomepageCategoryTile[] }) {
  const sectionRef = useSoftReveal<HTMLElement>();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const reduce = useReducedMotion();

  const updateAffordance = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateAffordance();
    el.addEventListener("scroll", updateAffordance, { passive: true });
    const ro = new ResizeObserver(updateAffordance);
    ro.observe(el);

    // Pointer drag — keeps horizontal rail interactive without page scroll jumps.
    let dragging = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      el.setPointerCapture(e.pointerId);
      el.classList.add("cursor-grabbing");
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startScroll - dx;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("cursor-grabbing");
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    };
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("click", onClickCapture, true);

    return () => {
      el.removeEventListener("scroll", updateAffordance);
      ro.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("click", onClickCapture, true);
    };
  }, [updateAffordance, tiles]);

  const scrollByCard = useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-category-card]");
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.75;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * amount, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByCard(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByCard(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        scrollerRef.current?.scrollTo({
          left: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      } else if (e.key === "End") {
        e.preventDefault();
        const el = scrollerRef.current;
        if (!el) return;
        el.scrollTo({
          left: el.scrollWidth,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }
    },
    [scrollByCard]
  );

  if (!tiles.length) return null;

  return (
    <section ref={sectionRef} className="section-pad border-b border-[var(--line)]">
      <div className="container-choc">
        <div
          className="mb-10 flex flex-wrap items-end justify-between gap-4"
          data-reveal
        >
          <div>
            <p className="eyebrow">Explore</p>
            <h2 className="display-lg mt-3">Find your sweet moment</h2>
          </div>
          <div className="hidden items-center gap-2 md:flex" data-reveal>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--line)] text-charcoal transition hover:border-accent disabled:opacity-30 focus-ring"
              aria-label="Previous categories"
              disabled={!canPrev}
              onClick={() => scrollByCard(-1)}
            >
              <Chevron dir="prev" />
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--line)] text-charcoal transition hover:border-accent disabled:opacity-30 focus-ring"
              aria-label="Next categories"
              disabled={!canNext}
              onClick={() => scrollByCard(1)}
            >
              <Chevron dir="next" />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          role="region"
          aria-label="Shop categories"
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="category-rail -mx-5 flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:-mx-8 sm:px-8 lg:-mx-12 lg:gap-5 lg:px-12 [scrollbar-width:thin]"
        >
          {tiles.map((tile) => (
            <m.div
              key={tile.handle}
              data-category-card
              className="w-[min(78vw,18.5rem)] shrink-0 snap-start sm:w-[min(42vw,20rem)] lg:w-[min(28vw,22rem)] [transform-style:preserve-3d]"
              whileHover={
                reduce
                  ? undefined
                  : {
                      y: -10,
                      rotateX: 4,
                      rotateY: -4,
                      scale: 1.03,
                      transition: { type: "spring", stiffness: 320, damping: 22 },
                    }
              }
              style={{ transformPerspective: 900 }}
            >
              <Link
                href={tile.href}
                className="group relative block aspect-[4/5] overflow-hidden bg-cream-deep/40 focus-ring"
                draggable={false}
              >
                {tile.image && !tile.typographic ? (
                  <Image
                    src={tile.image}
                    alt={tile.imageAlt}
                    fill
                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 42vw, 22rem"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.08] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    draggable={false}
                  />
                ) : (
                  <div
                    className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(176,138,79,0.22),transparent_55%),linear-gradient(160deg,var(--cream-soft),var(--cream-deep))]"
                    aria-hidden
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/90 via-cocoa/45 to-transparent"
                  aria-hidden
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-6">
                  <p className="font-display text-3xl tracking-tight drop-shadow-sm">
                    {tile.label}
                  </p>
                  <p className="mt-1 text-sm text-cream/95 drop-shadow-sm">
                    {tile.copy}
                  </p>
                </div>
              </Link>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
