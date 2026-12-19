"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addToCart, type CartActionState } from "@/app/actions/cart";

export function AddToCartForm({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const max = Math.max(0, stock);
  const outOfStock = max === 0;

  const [quantity, setQuantity] = useState(1);
  const [state, action, pending] = useActionState<CartActionState, FormData>(
    addToCart,
    null,
  );

  // Stock is re-fetched after each add (refresh()); never show more than it allows.
  const qty = outOfStock ? 0 : Math.min(Math.max(quantity, 1), max);
  const clamp = (n: number) => Math.min(Math.max(Number.isFinite(n) ? n : 1, 1), max);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="quantity" className="mb-2 block text-sm font-medium">
            Quantity
          </label>
          <div className="inline-flex h-11 items-center rounded-md border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={outOfStock || qty <= 1}
              onClick={() => setQuantity(clamp(qty - 1))}
              className="h-full w-10 text-lg transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              &minus;
            </button>
            <input
              id="quantity"
              name="quantity"
              type="number"
              inputMode="numeric"
              min={outOfStock ? 0 : 1}
              max={max}
              value={qty}
              disabled={outOfStock}
              onChange={(e) => setQuantity(clamp(e.target.valueAsNumber))}
              className="h-full w-14 [appearance:textfield] border-x border-border bg-transparent text-center text-sm outline-none disabled:opacity-40 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={outOfStock || qty >= max}
              onClick={() => setQuantity(clamp(qty + 1))}
              className="h-full w-10 text-lg transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={outOfStock || pending}
          className="inline-flex h-11 min-w-44 flex-1 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
        >
          {pending ? "Adding…" : "Add to Cart"}
        </button>
      </div>

      <div aria-live="polite" className="min-h-5 text-sm">
        {state && (
          <p className={state.ok ? "text-success" : "text-danger"}>
            {state.message}{" "}
            {state.ok && (
              <Link href="/cart" className="font-medium underline underline-offset-4">
                View cart
              </Link>
            )}
          </p>
        )}
      </div>
    </form>
  );
}
