"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ProductTile } from "@/components/ui/ProductTile";
import type { StoreCategory } from "@/lib/medusa";
import type { StorefrontProduct } from "@/lib/medusa";

type SortKey = "featured" | "name-asc" | "name-desc";

function categoryFromSearch(): string {
  if (typeof window === "undefined") return "all";
  const params = new URLSearchParams(window.location.search);
  return params.get("category") || params.get("filter") || "all";
}

export function ShopExperience({
  products,
  categories,
}: {
  products: StorefrontProduct[];
  categories: StoreCategory[];
}) {
  const [filter, setFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const reduce = useReducedMotion();
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });

  useEffect(() => {
    setFilter(categoryFromSearch());
  }, []);

  const tabs = useMemo(
    () => [{ id: "all", label: "All" }, ...categories.map((c) => ({ id: c.handle, label: c.name }))],
    [categories]
  );

  const visible = useMemo(() => {
    const filtered =
      filter === "all"
        ? products.filter((p) => !p.exampleOnly)
        : products.filter(
            (p) => !p.exampleOnly && p.categoryHandle === filter
          );
    const sorted = [...filtered];
    if (sort === "name-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "name-desc") {
      sorted.sort((a, b) => b.title.localeCompare(a.title));
    }
    return sorted;
  }, [products, filter, sort]);

  const measurePill = () => {
    const root = tablistRef.current;
    if (!root) return;
    const activeBtn = root.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!activeBtn) return;
    const rootBox = root.getBoundingClientRect();
    const box = activeBtn.getBoundingClientRect();
    setPill({
      x: box.left - rootBox.left + root.scrollLeft,
      y: box.top - rootBox.top,
      w: box.width,
      h: box.height,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measurePill();
  }, [filter, tabs]);

  useEffect(() => {
    const onResize = () => measurePill();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [filter, tabs]);

  function selectFilter(next: string) {
    setFilter(next);
    const url = new URL(window.location.href);
    url.searchParams.delete("filter");
    if (next === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", next);
    window.history.replaceState({}, "", url.toString());
  }

  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad !pb-10">
        <p className="eyebrow">Collection</p>
        <h1 className="display-lg mt-3">Shop</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Handmade chocolates, bars, drinks, and lifestyle gifts from Courtney&apos;s
          kitchen.
        </p>

        <div className="mt-10 flex flex-col gap-4 border-y border-[var(--line)] py-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            ref={tablistRef}
            className="relative flex flex-wrap gap-2"
            role="tablist"
            aria-label="Category"
          >
            {pill.ready && !reduce && (
              <m.span
                aria-hidden
                className="pointer-events-none absolute rounded-md border border-accent bg-cream shadow-[inset_0_0_0_1px_var(--accent)]"
                initial={false}
                animate={{
                  x: pill.x,
                  y: pill.y,
                  width: pill.w,
                  height: pill.h,
                }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {pill.ready && reduce && (
              <span
                aria-hidden
                className="pointer-events-none absolute rounded-md border border-accent bg-cream shadow-[inset_0_0_0_1px_var(--accent)]"
                style={{
                  transform: `translate(${pill.x}px, ${pill.y}px)`,
                  width: pill.w,
                  height: pill.h,
                }}
              />
            )}
            {tabs.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className="relative z-[1] option-card !rounded-md !px-3 !py-2 text-[11px] uppercase tracking-[0.16em]"
                  onClick={() => selectFilter(f.id)}
                >
                  <span className="relative z-[1]">{f.label}</span>
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-3 text-sm text-muted">
            <span className="label-caps !normal-case tracking-[0.12em]">Sort</span>
            <select
              className="field-input w-auto py-2"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="featured">Featured</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </label>
        </div>

        <p className="mt-6 text-sm text-muted">
          {visible.length} product{visible.length === 1 ? "" : "s"}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
          {/* sync = enter/exit together so the grid never goes fully empty cream */}
          <AnimatePresence initial={false}>
            {visible.map((product, i) => (
              <ProductTile
                key={product.id}
                product={product}
                priority={i < 4}
              />
            ))}
          </AnimatePresence>
        </div>
        {visible.length === 0 && (
          <p className="mt-10 max-w-md text-sm leading-relaxed text-muted">
            Nothing in this category yet. Browse all products, or check back soon.
          </p>
        )}
      </div>
    </div>
  );
}
