"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Never remount or opacity-hide the whole tree (that flashes empty cream).
 * When the View Transitions API is available, morph between routes instead
 * of blanking <main>.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    // Prefer CSS view-transition if the browser started one via Next.
    // Fallback: ensure main stays painted (no opacity:0 class toggles).
    document.documentElement.dataset.route = pathname;
  }, [pathname]);

  return <>{children}</>;
}
