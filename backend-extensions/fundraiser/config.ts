/**
 * Fundraiser pay-what-you-want settings (Medusa backend).
 *
 * Keep in sync with storefront/src/lib/fundraiserConfig.ts.
 *
 * TODO(Courtney): Confirm the minimum donation amount (CAD) and whether any
 * gift unlock thresholds should apply. Defaults are conservative: CA$1 minimum
 * and no thresholds — do not invent goals, raised totals, or charity claims.
 */

export const FUNDRAISER_CONFIG = {
  currencyCode: "cad",
  /** Minimum donation in CAD major units (dollars). */
  minimumAmountCad: 1,
  /**
   * Optional gift unlock thresholds (CAD). Empty by default — any donation
   * at or above the minimum may include one free lifestyle gift.
   */
  giftThresholds: [] as { amountCad: number; label: string }[],
  /** Medusa product handle for the donation line item (custom unit_price). */
  donationProductHandle: "fundraiser-donation",
  /** Display title for the donation line item. */
  donationLineTitle: "Fundraiser donation",
  /** Medusa product category handle for free lifestyle gifts. */
  lifestyleCategoryHandle: "lifestyle",
} as const;

export type FundraiserConfig = typeof FUNDRAISER_CONFIG;
