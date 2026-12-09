import "server-only";
import { cookies as nextCookies } from "next/headers";

const CART_COOKIE = "_medusa_cart_id";

export async function getCartId(): Promise<string | undefined> {
  const cookies = await nextCookies();
  return cookies.get(CART_COOKIE)?.value;
}

export async function setCartId(cartId: string): Promise<void> {
  const cookies = await nextCookies();
  cookies.set(CART_COOKIE, cartId, {
    maxAge: 60 * 60 * 24 * 14,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function removeCartId(): Promise<void> {
  const cookies = await nextCookies();
  cookies.set(CART_COOKIE, "", {
    maxAge: -1,
    path: "/",
  });
}
