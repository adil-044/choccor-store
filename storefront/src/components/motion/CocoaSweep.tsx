"use client";

/**
 * Lightweight coded hero flourish — warm light sweep via CSS only.
 * No images, no canvas. Disabled under prefers-reduced-motion.
 */
export function CocoaSweep() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      <div className="cocoa-sweep absolute -inset-y-8 -left-1/3 w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
    </div>
  );
}
