/**
 * Offline demo cart — only when NEXT_PUBLIC_DEMO_CART=1 and Medusa key is absent.
 * Prices mirror live Medusa CAD amounts confirmed on choccor.store (not invented).
 */
export const DEMO_CART_ENABLED =
  process.env.NEXT_PUBLIC_DEMO_CART === "1";

/** handle → CAD major units (confirmed live retail). */
export const DEMO_PRICES_CAD: Record<string, number> = {
  "juice-berry-rush": 6,
  "pistachio-almond-bar": 9,
};

export function demoVariantId(handle: string): string {
  return `local_${handle}`;
}

export function isDemoVariantId(variantId: string | null | undefined): boolean {
  return Boolean(variantId?.startsWith("local_"));
}

export function demoPriceForHandle(handle: string): number | null {
  const n = DEMO_PRICES_CAD[handle];
  return typeof n === "number" ? n : null;
}
