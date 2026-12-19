import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PurchasePanel, PurchasePanelSkeleton } from "@/components/purchase-panel";
import { formatPrice } from "@/lib/format";
import { getProduct } from "@/lib/products";

/**
 * Reads `params` (URL data) inside its own Suspense boundary, as required for
 * instant navigations: the page itself never awaits `params`, so the App Shell
 * stays shared across every product link. The product data itself is cached
 * (`use cache` in lib/products.ts).
 */
export async function ProductDetails({
  params,
}: {
  params: Promise<{ param: string }>;
}) {
  const { param } = await params;
  const product = await getProduct(param);
  if (!product) notFound();

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-subtle">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          preload
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <Link
            href={`/search?category=${product.category}`}
            className="text-xs font-medium uppercase tracking-wider text-muted hover:text-foreground"
          >
            {product.category}
          </Link>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 text-2xl" data-testid="product-price">
            {formatPrice(product.price)}
          </p>
        </div>

        <p className="text-pretty leading-relaxed text-muted">{product.description}</p>

        <div className="border-t border-border pt-6">
          <Suspense fallback={<PurchasePanelSkeleton />}>
            <PurchasePanel productId={product.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14" aria-busy="true" aria-label="Loading product">
      <div className="skeleton aspect-square rounded-2xl" />
      <div className="flex flex-col gap-6">
        <div className="space-y-3">
          <div className="skeleton h-3 w-20 rounded" />
          <div className="skeleton h-9 w-3/4 rounded" />
          <div className="skeleton h-7 w-24 rounded" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
        <div className="border-t border-border pt-6">
          <PurchasePanelSkeleton />
        </div>
      </div>
    </div>
  );
}
