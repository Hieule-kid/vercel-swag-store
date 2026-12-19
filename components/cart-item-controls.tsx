"use client";

import { useState, useTransition } from "react";
import { removeCartItem, updateCartItem } from "@/app/actions/cart";

export function CartItemControls({
  productId,
  quantity,
  name,
}: {
  productId: string;
  quantity: number;
  name: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) => {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(res.message ?? "Something went wrong.");
    });
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label={`Quantity for ${name}`}
          className="inline-flex h-9 items-center rounded-md border border-border"
        >
          <button
            type="button"
            aria-label={`Decrease quantity of ${name}`}
            disabled={pending}
            onClick={() =>
              run(() =>
                quantity <= 1
                  ? removeCartItem(productId)
                  : updateCartItem(productId, quantity - 1),
              )
            }
            className="h-full w-9 transition-colors hover:bg-subtle disabled:opacity-40"
          >
            &minus;
          </button>
          <span
            aria-live="polite"
            data-testid="cart-item-quantity"
            className="w-9 text-center text-sm tabular-nums"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase quantity of ${name}`}
            disabled={pending}
            onClick={() => run(() => updateCartItem(productId, quantity + 1))}
            className="h-full w-9 transition-colors hover:bg-subtle disabled:opacity-40"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => removeCartItem(productId))}
          className="text-sm text-muted underline-offset-4 transition-colors hover:text-danger hover:underline disabled:opacity-40"
        >
          Remove
        </button>

        {pending && (
          <span
            role="status"
            aria-label="Updating cart"
            className="size-4 animate-spin rounded-full border-2 border-border border-t-foreground"
          />
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
