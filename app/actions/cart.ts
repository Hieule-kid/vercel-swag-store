"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { api, type ApiResult } from "@/lib/api";
import { CART_COOKIE } from "@/lib/cart";
import type { Cart } from "@/lib/types";

export type CartActionState = {
  ok: boolean;
  message: string;
  /** Changes on every submission so the UI can react to repeated adds. */
  nonce: number;
} | null;

/**
 * Create a cart and store its token in a *session* cookie (no maxAge/expires),
 * so the cart survives refreshes and navigation but not closing the browser.
 */
async function createCart(): Promise<string | null> {
  const res = await api<Cart>("/cart/create", { method: "POST" });
  if (!res.ok) return null;
  const token = res.headers.get("x-cart-token") ?? res.data.token;
  (await cookies()).set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return token;
}

async function getOrCreateToken(): Promise<string | null> {
  return (await cookies()).get(CART_COOKIE)?.value ?? (await createCart());
}

// "Cart with id '…' not found" (cart gone) vs "Cart item with id '…' not found".
const isMissingCart = (r: ApiResult<unknown>) =>
  !r.ok && r.code === "NOT_FOUND" && /^Cart with id/i.test(r.message);

/**
 * Run a cart mutation; if the API says the cart is gone (tokens expire after
 * 24h of inactivity) transparently start a new one and retry once.
 */
async function withCart<T>(
  run: (token: string) => Promise<ApiResult<T>>,
): Promise<ApiResult<T> | null> {
  const token = await getOrCreateToken();
  if (!token) return null;
  let res = await run(token);
  if (isMissingCart(res)) {
    const fresh = await createCart();
    if (!fresh) return null;
    res = await run(fresh);
  }
  return res;
}

const fail = (message: string): CartActionState => ({
  ok: false,
  message,
  nonce: Date.now(),
});

function parseQuantity(value: FormDataEntryValue | null): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

export async function addToCart(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = String(formData.get("productId") ?? "");
  const quantity = parseQuantity(formData.get("quantity"));
  if (!productId || quantity === null) return fail("Choose a valid quantity.");

  const res = await withCart((token) =>
    api<Cart>("/cart", {
      method: "POST",
      cartToken: token,
      body: JSON.stringify({ productId, quantity }),
    }),
  );
  if (!res || !res.ok) return fail(res?.message ?? "Couldn't add to cart.");

  refresh(); // re-render dynamic parts (header badge) with the new cart
  return {
    ok: true,
    message: `Added ${quantity} to your cart.`,
    nonce: Date.now(),
  };
}

export async function updateCartItem(
  productId: string,
  quantity: number,
): Promise<{ ok: boolean; message?: string }> {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { ok: false, message: "Invalid quantity." };
  }

  const res = await withCart((token) =>
    api<Cart>(`/cart/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      cartToken: token,
      body: JSON.stringify({ quantity }),
    }),
  );
  if (!res || !res.ok) {
    return { ok: false, message: res?.message ?? "Couldn't update your cart." };
  }
  refresh();
  return { ok: true };
}

export async function removeCartItem(
  productId: string,
): Promise<{ ok: boolean; message?: string }> {
  const res = await withCart((token) =>
    api<Cart>(`/cart/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      cartToken: token,
    }),
  );
  if (!res || !res.ok) {
    return { ok: false, message: res?.message ?? "Couldn't remove the item." };
  }
  refresh();
  return { ok: true };
}
