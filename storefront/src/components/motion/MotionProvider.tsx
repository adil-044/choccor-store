"use client";

import { LazyMotion, domMax, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * domMax (not domAnimation) is required for layoutId / shared-layout
 * transitions such as the shop filter pill.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
