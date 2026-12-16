/**
 * Fundraiser pay-what-you-want settings.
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
   * Optional gift unlock thresholds (CAD). Empty by default.
   * Example once Courtney confirms:
   * [{ amountCad: 25, label: "Includes a thank-you gift" }]
   */
  giftThresholds: [] as { amountCad: number; label: string }[],
  /** Quick-pick chip amounts in CAD. */
  quickPicksCad: [5, 10, 25, 50, 100],
  /** Slider upper bound for the amount control (CAD). */
  sliderMaxCad: 200,
  /**
   * Medusa product handle for the donation line item (custom unit_price).
   * Create this product + a single variant in Admin before going live.
   */
  donationProductHandle: "fundraiser-donation",
  /** Medusa product category handle for free lifestyle gifts. */
  lifestyleCategoryHandle: "lifestyle",
} as const;

export type FundraiserConfig = typeof FUNDRAISER_CONFIG;
