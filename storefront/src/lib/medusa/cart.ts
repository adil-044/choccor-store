"use server";

import { revalidateTag } from "next/cache";
import { DEFAULT_COUNTRY_CODE, hasPublishableKey, medusa, STRIPE_PROVIDER_ID } from "./client";
import { getCartId, removeCartId, setCartId } from "./cookies";
import { getCanadaRegion } from "./region";

export type CartDTO = {
  id: string;
  email?: string | null;
  currency_code?: string;
  item_subtotal?: number | null;
  subtotal?: number | null;
  total?: number | null;
  tax_total?: number | null;
  shipping_total?: number | null;
  items?: CartLineDTO[];
  shipping_address?: AddressDTO | null;
  billing_address?: AddressDTO | null;
  shipping_methods?: { id?: string; name?: string; amount?: number | null }[];
  payment_collection?: {
    payment_sessions?: PaymentSessionDTO[];
  } | null;
  region_id?: string | null;
};

export type CartLineDTO = {
  id: string;
  title?: string | null;
  thumbnail?: string | null;
  quantity: number;
  unit_price?: number | null;
  total?: number | null;
  variant_id?: string | null;
  product_handle?: string | null;
  product?: { handle?: string | null; thumbnail?: string | null } | null;
  variant?: { product?: { handle?: string | null } | null } | null;
};

export type AddressDTO = {
  first_name?: string | null;
  last_name?: string | null;
  address_1?: string | null;
  address_2?: string | null;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  country_code?: string | null;
  phone?: string | null;
  company?: string | null;
};

export type PaymentSessionDTO = {
  id: string;
  status?: string;
  provider_id?: string;
  data?: { client_secret?: string; [key: string]: unknown };
};

export type ShippingOptionDTO = {
  id: string;
  name?: string | null;
  amount?: number | null;
  price_type?: string | null;
};

const CART_FIELDS =
  "*items,*items.variant,*items.product,*region,*shipping_address,*billing_address,*shipping_methods,+item_subtotal,+subtotal,+total,+tax_total,+shipping_total,*payment_collection,*payment_collection.payment_sessions";

function errMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return "Something went wrong talking to the store API.";
}

export async function retrieveCart(cartId?: string): Promise<CartDTO | null> {
  if (!hasPublishableKey()) return null;
  const id = cartId || (await getCartId());
  if (!id) return null;
  try {
    const res = await medusa.store.cart.retrieve(id, { fields: CART_FIELDS });
    return (res.cart as CartDTO) || null;
  } catch {
    return null;
  }
}

export async function getOrCreateCart(): Promise<CartDTO | null> {
  if (!hasPublishableKey()) return null;

  const existing = await retrieveCart();
  if (existing) return existing;

  const region = await getCanadaRegion();
  if (!region) {
    throw new Error("Checkout isn’t available right now. Please try again later or contact us.");
  }

  try {
    const { cart } = await medusa.store.cart.create({
      region_id: region.id,
    });
    await setCartId(cart.id);
    revalidateTag("cart");
    return (await retrieveCart(cart.id)) || (cart as CartDTO);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function addToCart(variantId: string, quantity = 1): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!variantId) return { ok: false, error: "This product cannot be added yet." };
  if (!hasPublishableKey()) {
    return { ok: false, error: "Online ordering isn’t available right now. Please contact us." };
  }
  try {
    const cart = await getOrCreateCart();
    if (!cart) return { ok: false, error: "Could not create a cart." };
    await medusa.store.cart.createLineItem(cart.id, {
      variant_id: variantId,
      quantity: Math.max(1, quantity),
    });
    revalidateTag("cart");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function updateLineItem(
  lineId: string,
  quantity: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cartId = await getCartId();
  if (!cartId) return { ok: false, error: "Cart not found." };
  try {
    if (quantity <= 0) {
      await medusa.store.cart.deleteLineItem(cartId, lineId);
    } else {
      await medusa.store.cart.updateLineItem(cartId, lineId, { quantity });
    }
    revalidateTag("cart");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function removeLineItem(
  lineId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  return updateLineItem(lineId, 0);
}

export async function updateCartDetails(data: {
  email?: string;
  shipping_address?: AddressDTO;
  billing_address?: AddressDTO;
}): Promise<{ ok: true; cart: CartDTO | null } | { ok: false; error: string }> {
  const cartId = await getCartId();
  if (!cartId) return { ok: false, error: "Cart not found." };
  try {
    await medusa.store.cart.update(cartId, data as Record<string, unknown>);
    revalidateTag("cart");
    return { ok: true, cart: await retrieveCart(cartId) };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function listShippingOptions(): Promise<ShippingOptionDTO[]> {
  const cartId = await getCartId();
  if (!cartId || !hasPublishableKey()) return [];
  try {
    const res = await medusa.store.fulfillment.listCartOptions({ cart_id: cartId });
    return (res.shipping_options || []) as ShippingOptionDTO[];
  } catch {
    return [];
  }
}

export async function setShippingMethod(
  optionId: string
): Promise<{ ok: true; cart: CartDTO | null } | { ok: false; error: string }> {
  const cartId = await getCartId();
  if (!cartId) return { ok: false, error: "Cart not found." };
  try {
    await medusa.store.cart.addShippingMethod(cartId, { option_id: optionId });
    revalidateTag("cart");
    return { ok: true, cart: await retrieveCart(cartId) };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function initiateStripePaymentSession(): Promise<
  | { ok: true; cart: CartDTO; clientSecret: string | null }
  | { ok: false; error: string }
> {
  const cart = await retrieveCart();
  if (!cart) return { ok: false, error: "Cart not found." };
  try {
    const res = await medusa.store.payment.initiatePaymentSession(cart, {
      provider_id: STRIPE_PROVIDER_ID,
    });
    const updated = (res.cart as CartDTO) || (await retrieveCart(cart.id));
    if (!updated) return { ok: false, error: "We couldn’t start payment. Please try again or contact us." };
    const session = updated.payment_collection?.payment_sessions?.find(
      (s) => s.provider_id === STRIPE_PROVIDER_ID
    );
    const clientSecret =
      (session?.data?.client_secret as string | undefined) || null;
    revalidateTag("cart");
    return { ok: true, cart: updated, clientSecret };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function placeOrder(cartId?: string): Promise<
  | { ok: true; orderId: string }
  | { ok: false; error: string }
> {
  const id = cartId || (await getCartId());
  if (!id) return { ok: false, error: "Cart not found." };
  try {
    const res = await medusa.store.cart.complete(id);
    if (res.type === "order" && res.order?.id) {
      await removeCartId();
      revalidateTag("cart");
      return { ok: true, orderId: res.order.id };
    }
    return {
      ok: false,
      error: "Payment went through, but we couldn’t finish the order. Please contact us so we can help.",
    };
  } catch (e) {
    return { ok: false, error: errMessage(e) };
  }
}

export async function getDefaultCountryCode(): Promise<string> {
  return DEFAULT_COUNTRY_CODE;
}
