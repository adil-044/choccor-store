/**
 * Public Medusa helpers for the storefront.
 * Prefer importing from `@/lib/medusa/products` for new code.
 */
export {
  getHomepageProducts,
  getCatalogProducts,
  getStorefrontProduct,
  listProductHandles,
  withLocalAssetPaths,
  type StorefrontProduct,
} from "./medusa/products";

export {
  medusa,
  hasPublishableKey,
  hasStripeKey,
  STRIPE_PROVIDER_ID,
  STRIPE_PUBLISHABLE_KEY,
  DEFAULT_COUNTRY_CODE,
} from "./medusa/client";
