/** Browser-safe public env helpers (no Medusa SDK import). */

export const STRIPE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_STRIPE_KEY || "";

export const MEDUSA_BACKEND_URL = (
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "https://api.choccor.store"
).replace(/\/$/, "");

export function hasStripeKey(): boolean {
  return Boolean(STRIPE_PUBLISHABLE_KEY);
}

export function hasPublishableKey(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY);
}
