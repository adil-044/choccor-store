/**
 * Public Medusa helpers for the storefront.
 * Prefer importing from `@/lib/medusa/products` for new code.
 */
export {
  getHomepageProducts,
  getCatalogProducts,
  getProductsByCategoryHandle,
  getStorefrontProduct,
  listProductHandles,
  withLocalAssetPaths,
  type StorefrontProduct,
} from "./medusa/products";

export {
  listStoreCategories,
  type StoreCategory,
} from "./medusa/categories";

export {
  getHomepageCategoryTiles,
  type HomepageCategoryTile,
} from "./medusa/categoryTiles";

export {
  medusa,
  hasPublishableKey,
  hasStripeKey,
  STRIPE_PROVIDER_ID,
  STRIPE_PUBLISHABLE_KEY,
  DEFAULT_COUNTRY_CODE,
} from "./medusa/client";

export { donateToFundraiser } from "./medusa/fundraiser";
