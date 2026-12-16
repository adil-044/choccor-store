"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/**
 * Soft y-rise reveal. No opacity:0 — avoids empty cream flashes on refresh
 * or route changes when ScrollTrigger recalculates.
 */
export function useSoftReveal<T extends HTMLElement>(stagger = 0.08) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }
    const items = el.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { y: 22 },
        {
          y: 0,
          duration: 0.85,
          ease: "power2.out",
          stagger,
          immediateRender: false,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
            onRefresh(self) {
              if (self.progress > 0 || self.isActive) {
                self.animation?.progress(1);
              }
            },
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [stagger]);

  return ref;
}
