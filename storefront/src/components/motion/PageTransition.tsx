"use client";

import type { ReactNode } from "react";

/**
 * Route changes must never remount the whole tree (that flashes empty cream).
 * Keep this a passthrough — page-local motion owns entrance effects.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
