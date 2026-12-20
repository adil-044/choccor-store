"use client";

import { useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type LenisLike = {
  destroy: () => void;
  on: (event: string, cb: () => void) => void;
  raf: (time: number) => void;
};

/**
 * Lenis starts after idle so smooth-scroll cannot delay LCP.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let cancelled = false;
    let lenis: LenisLike | null = null;
    let ticker: ((time: number) => void) | null = null;
    let idleHandle: number | null = null;

    const start = () => {
      void import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const instance = new Lenis({
          duration: 1.15,
          smoothWheel: true,
          touchMultiplier: 1.1,
        }) as unknown as LenisLike;
        lenis = instance;
        (window as unknown as { __lenis?: LenisLike }).__lenis = instance;
        instance.on("scroll", ScrollTrigger.update);
        ticker = (time: number) => {
          instance.raf(time * 1000);
        };
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
      });
    };

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(start, { timeout: 1200 });
    } else {
      idleHandle = window.setTimeout(start, 400);
    }

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function" && idleHandle != null) {
        window.cancelIdleCallback(idleHandle);
      } else if (idleHandle != null) {
        window.clearTimeout(idleHandle);
      }
      if (ticker) gsap.ticker.remove(ticker);
      const w = window as unknown as { __lenis?: LenisLike };
      if (w.__lenis === lenis) delete w.__lenis;
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
}
