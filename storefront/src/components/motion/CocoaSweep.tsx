"use client";

/**
 * Warm cocoa light sweep across the hero.
 * CSS-only; disabled under prefers-reduced-motion.
 * Kept strong enough to read on cream (via-gold ~40%).
 */
export function CocoaSweep() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      aria-hidden
    >
      <div className="cocoa-sweep absolute -inset-y-20 -left-1/2 w-[65%] skew-x-[-16deg] bg-gradient-to-r from-transparent via-[rgba(176,138,79,0.55)] to-transparent mix-blend-soft-light" />
    </div>
  );
}
