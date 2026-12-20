"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/lib/cart";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransition } from "@/components/motion/PageTransition";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <CartProvider>
        <PageTransition>{children}</PageTransition>
        <CartDrawer />
      </CartProvider>
    </MotionProvider>
  );
}
