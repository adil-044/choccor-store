"use server";

import { revalidateTag } from "next/cache";
import { FUNDRAISER_CONFIG } from "@/lib/fundraiserConfig";
import {
  getOrCreateCart,
  retrieveCart,
  type CartDTO,
} from "./cart";
import {
  hasPublishableKey,
  MEDUSA_BACKEND_URL,
  PUBLISHABLE_KEY,
} from "./client";
import { getCartId } from "./cookies";

export type DonateResult =
  | { ok: true; cart: CartDTO | null }
  | { ok: false; error: string };

/**
 * Call Medusa POST /store/fundraiser/donate, then refresh the cart cookie state.
 */
export async function donateToFundraiser(input: {
  amountCad: number;
  giftVariantId?: string | null;
}): Promise<DonateResult> {
  if (!hasPublishableKey()) {
    return {
      ok: false,
      error: "Online ordering isn’t available right now. Please contact us.",
    };
  }

  const amount = Number(input.amountCad);
  if (!Number.isFinite(amount) || amount < FUNDRAISER_CONFIG.minimumAmountCad) {
    return {
      ok: false,
      error: `Please choose at least CA$${FUNDRAISER_CONFIG.minimumAmountCad}.`,
    };
  }

  try {
    const cart = await getOrCreateCart();
    if (!cart?.id) {
      return { ok: false, error: "Could not create a cart." };
    }

    const backend = (
      process.env.MEDUSA_BACKEND_URL || MEDUSA_BACKEND_URL
    ).replace(/\/$/, "");

    const res = await fetch(`${backend}/store/fundraiser/donate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(PUBLISHABLE_KEY
          ? { "x-publishable-api-key": PUBLISHABLE_KEY }
          : {}),
      },
      body: JSON.stringify({
        cart_id: cart.id,
        amount_cad: Math.round(amount * 100) / 100,
        gift_variant_id: input.giftVariantId || undefined,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      let message = "Could not add your donation. Please try again.";
      try {
        const data = (await res.json()) as { message?: string };
        if (data.message) message = data.message;
      } catch {
        /* ignore */
      }
      return { ok: false, error: message };
    }

    revalidateTag("cart");
    const cartId = (await getCartId()) || cart.id;
    return { ok: true, cart: await retrieveCart(cartId) };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Something went wrong.",
    };
  }
}
