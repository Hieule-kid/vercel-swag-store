import Image from "next/image";
import Link from "next/link";
import { getCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CartItemControls } from "./cart-item-controls";

/** DYNAMIC: depends on the visitor's cart cookie; rendered inside <Suspense>. */
export async function CartView() {
  const cart = await getCart();

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border py-20 text-center">
        <h2 className="text-xl font-semibold">Your cart is empty</h2>
        <p className="max-w-sm text-muted">
          Looks like you haven&apos;t added anything yet. Find something you like.
        </p>
        <Link
          href="/search"
          className="inline-flex h-11 items-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-border rounded-2xl border border-border">
        {cart.items.map((item) => (
          <li key={item.productId} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
            <Link
              href={`/products/${item.product.slug}`}
              className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-subtle sm:size-28"
            >
              <Image
                src={item.product.images[0]}
                alt={item.product.name}
                fill
                sizes="112px"
                className="object-cover"
              />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="line-clamp-2 font-medium hover:underline"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {formatPrice(item.product.price)} each
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums" data-testid="line-total">
                  {formatPrice(item.lineTotal)}
                </p>
              </div>

              <CartItemControls
                productId={item.productId}
                quantity={item.quantity}
                name={item.product.name}
              />
            </div>
          </li>
        ))}
      </ul>

      <aside
        aria-label="Order summary"
        className="space-y-4 rounded-2xl border border-border p-5 lg:sticky lg:top-24"
      >
        <h2 className="text-lg font-semibold">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">
              Items ({cart.totalItems})
            </dt>
            <dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="text-muted">Calculated at checkout</dd>
          </div>
        </dl>
        <div className="flex justify-between border-t border-border pt-4 font-semibold">
          <span>Subtotal</span>
          <span data-testid="cart-subtotal" className="tabular-nums">
            {formatPrice(cart.subtotal)}
          </span>
        </div>
        <button
          type="button"
          disabled
          title="Checkout isn't part of this demo"
          className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-md bg-accent text-sm font-medium text-accent-foreground opacity-50"
        >
          Checkout (demo)
        </button>
      </aside>
    </div>
  );
}

export function CartViewSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="divide-y divide-border rounded-2xl border border-border">
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-4 p-5">
            <div className="skeleton size-24 shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-4 w-1/4" />
              <div className="skeleton h-9 w-40" />
            </div>
          </div>
        ))}
      </div>
      <div className="skeleton h-56" />
    </div>
  );
}
