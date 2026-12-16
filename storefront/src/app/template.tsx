"use client";

import { ViewTransition } from "react";
import type { ReactNode } from "react";

/**
 * React View Transition around page children — morphs incoming content
 * instead of blanking <main> to cream on client navigations.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition>{children}</ViewTransition>;
}
