import Medusa from "@medusajs/js-sdk";
import {
  hasPublishableKey as publicHasPublishableKey,
  hasStripeKey as publicHasStripeKey,
  MEDUSA_BACKEND_URL,
  STRIPE_PUBLISHABLE_KEY as PUBLIC_STRIPE_KEY,
} from "@/lib/public-env";

export { MEDUSA_BACKEND_URL };

const BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL || MEDUSA_BACKEND_URL
).replace(/\/$/, "");

export const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "";

export const STRIPE_PUBLISHABLE_KEY = PUBLIC_STRIPE_KEY;

export const DEFAULT_COUNTRY_CODE = (
  process.env.NEXT_PUBLIC_DEFAULT_REGION || "ca"
).toLowerCase();

/** Medusa Stripe provider id (module id `stripe` → `pp_stripe_stripe`). */
export const STRIPE_PROVIDER_ID = "pp_stripe_stripe";

export const medusa = new Medusa({
  baseUrl: BACKEND_URL,
  publishableKey: PUBLISHABLE_KEY || undefined,
  debug: process.env.NODE_ENV === "development",
});

export function hasPublishableKey(): boolean {
  return publicHasPublishableKey();
}

export function hasStripeKey(): boolean {
  return publicHasStripeKey();
}
