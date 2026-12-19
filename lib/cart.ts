import "server-only";
import { cookies } from "next/headers";
import { api } from "./api";
import type { Cart } from "./types";

export const CART_COOKIE = "swag_cart_token";

/**
 * Read the current cart. This reads cookies, so it is a request-time API:
 * callers must render it inside <Suspense>.
 *
 * Returns `null` when the visitor has no cart yet (or it expired).
 */
export async function getCart(): Promise<Cart | null> {
  const token = (await cookies()).get(CART_COOKIE)?.value;
  if (!token) return null;

  const res = await api<Cart>("/cart", { cartToken: token });
  return res.ok ? res.data : null;
}
