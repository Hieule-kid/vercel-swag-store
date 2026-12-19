import { api } from "@/lib/api";
import type { Stock } from "@/lib/types";
import { StockIndicator } from "./stock-indicator";
import { AddToCartForm } from "./add-to-cart-form";

/**
 * DYNAMIC: stock "may change on every request", so it is fetched uncached at
 * request time and streamed in behind a Suspense boundary on the product page.
 */
export async function PurchasePanel({ productId }: { productId: string }) {
  const res = await api<Stock>(`/products/${encodeURIComponent(productId)}/stock`);

  if (!res.ok) {
    return (
      <p role="alert" className="rounded-md border border-border p-4 text-sm text-muted">
        We couldn&apos;t check stock right now. Please refresh to try again.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <StockIndicator stock={res.data} />
      <AddToCartForm productId={productId} stock={res.data.stock} />
    </div>
  );
}

export function PurchasePanelSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="skeleton h-5 w-44" />
      <div className="flex items-end gap-4">
        <div className="skeleton h-11 w-36" />
        <div className="skeleton h-11 w-44" />
      </div>
    </div>
  );
}
