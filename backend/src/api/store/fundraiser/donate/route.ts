import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { addToCartWorkflow } from "@medusajs/medusa/core-flows";
import { FUNDRAISER_CONFIG } from "../../../../lib/fundraiser-config";

type DonateBody = {
  cart_id?: string;
  /** Donation amount in CAD major units (dollars). */
  amount_cad?: number;
  /** Optional lifestyle gift variant id (added at CA$0). */
  gift_variant_id?: string | null;
};

function giftAllowedForAmount(amountCad: number): boolean {
  const thresholds = FUNDRAISER_CONFIG.giftThresholds;
  if (!thresholds.length) return true;
  const minGift = Math.min(...thresholds.map((t) => t.amountCad));
  return amountCad >= minGift;
}

/**
 * POST /store/fundraiser/donate
 *
 * Validates a pay-what-you-want amount, adds a "Fundraiser donation" line with
 * a custom unit_price, and optionally adds one lifestyle gift at unit_price 0.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as DonateBody;
  const cartId = typeof body.cart_id === "string" ? body.cart_id.trim() : "";
  const amountCad = Number(body.amount_cad);
  const giftVariantId =
    typeof body.gift_variant_id === "string" && body.gift_variant_id.trim()
      ? body.gift_variant_id.trim()
      : null;

  if (!cartId) {
    res.status(400).json({ message: "cart_id is required." });
    return;
  }

  if (!Number.isFinite(amountCad) || amountCad < FUNDRAISER_CONFIG.minimumAmountCad) {
    res.status(400).json({
      message: `Donation must be at least CA$${FUNDRAISER_CONFIG.minimumAmountCad}.`,
    });
    return;
  }

  // Keep cents precision for the storefront amount input.
  const unitPrice = Math.round(amountCad * 100) / 100;

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);

  let donationVariantId: string | null = null;
  try {
    const { data: donationProducts } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "variants.id"],
      filters: { handle: FUNDRAISER_CONFIG.donationProductHandle },
    });
    const donationProduct = Array.isArray(donationProducts)
      ? donationProducts[0]
      : null;
    const variants = (donationProduct?.variants || []) as { id?: string }[];
    donationVariantId = variants[0]?.id || null;
  } catch {
    donationVariantId = null;
  }

  const items: {
    title?: string;
    variant_id?: string;
    quantity: number;
    unit_price: number;
    metadata?: Record<string, unknown>;
  }[] = [];

  if (donationVariantId) {
    items.push({
      variant_id: donationVariantId,
      quantity: 1,
      unit_price: unitPrice,
      metadata: {
        fundraiser: true,
        donation_amount_cad: unitPrice,
      },
    });
  } else {
    // No catalog SKU yet — still allow a titled custom-price line item.
    items.push({
      title: FUNDRAISER_CONFIG.donationLineTitle,
      quantity: 1,
      unit_price: unitPrice,
      metadata: {
        fundraiser: true,
        donation_amount_cad: unitPrice,
      },
    });
  }

  if (giftVariantId) {
    if (!giftAllowedForAmount(unitPrice)) {
      res.status(400).json({
        message: "This gift unlocks at a higher donation amount.",
      });
      return;
    }

    const { data: variants } = await query.graph({
      entity: "variant",
      fields: [
        "id",
        "title",
        "product.id",
        "product.title",
        "product.handle",
        "product.categories.id",
        "product.categories.handle",
      ],
      filters: { id: giftVariantId },
    });

    const variant = Array.isArray(variants) ? variants[0] : null;
    const categories =
      (variant?.product as { categories?: { handle?: string }[] } | undefined)
        ?.categories || [];
    const inLifestyle = categories.some(
      (c) => c.handle === FUNDRAISER_CONFIG.lifestyleCategoryHandle
    );

    if (!variant || !inLifestyle) {
      res.status(400).json({
        message: "Gift must be a product in the lifestyle category.",
      });
      return;
    }

    items.push({
      variant_id: giftVariantId,
      quantity: 1,
      unit_price: 0,
      metadata: {
        fundraiser_gift: true,
        donation_amount_cad: unitPrice,
      },
    });
  }

  try {
    await addToCartWorkflow(req.scope).run({
      input: {
        cart_id: cartId,
        items,
      },
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Could not add donation to cart.";
    res.status(400).json({ message });
    return;
  }

  const { data: carts } = await query.graph({
    entity: "cart",
    fields: [
      "id",
      "currency_code",
      "total",
      "subtotal",
      "item_subtotal",
      "items.*",
      "items.variant_id",
      "items.unit_price",
      "items.title",
      "items.quantity",
      "items.metadata",
    ],
    filters: { id: cartId },
  });

  res.status(200).json({ cart: Array.isArray(carts) ? carts[0] : carts });
}
