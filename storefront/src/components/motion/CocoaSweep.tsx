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
      <div className="cocoa-sweep absolute -inset-y-16 -left-1/2 w-[55%] skew-x-[-18deg] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
    </div>
  );
}
