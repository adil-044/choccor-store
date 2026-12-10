/**
 * Customer-facing price helpers.
 * Never invent amounts — only format values Medusa already returned.
 */

export const PRICE_COMING_SOON_LABEL = "Price coming soon";
export const CART_SUBTOTAL_LABEL = "Calculated at checkout";

const money = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

/**
 * Format a Medusa amount. Medusa Store API v2 calculated prices are typically
 * major units (dollars). If the value looks like minor units (>= 1000 and
 * integer-ish with no decimals from API), callers should pass major units.
 */
export function formatCad(amount: number | null | undefined, currencyCode = "cad"): string {
  if (amount == null || Number.isNaN(amount)) return PRICE_COMING_SOON_LABEL;
  const code = (currencyCode || "cad").toUpperCase();
  try {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: code,
    }).format(amount);
  } catch {
    return money.format(amount);
  }
}

export function formatProductPrice(
  amount?: number | null,
  currencyCode = "cad"
): string {
  if (amount == null) return PRICE_COMING_SOON_LABEL;
  return formatCad(amount, currencyCode);
}

export function formatCartMoney(
  amount?: number | null,
  currencyCode = "cad"
): string {
  if (amount == null) return CART_SUBTOTAL_LABEL;
  return formatCad(amount, currencyCode);
}
