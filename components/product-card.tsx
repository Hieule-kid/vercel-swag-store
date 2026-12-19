import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  preload = false,
}: {
  product: Product;
  preload?: boolean;
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-background transition-colors hover:border-foreground/40"
    >
      <div className="relative aspect-square overflow-hidden bg-subtle">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          preload={preload}
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</h3>
        <p className="mt-auto pt-1 text-sm text-muted">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

// Full class names so Tailwind can see them. 3 cols fits 6 items evenly,
// 5 cols fits the (max 5) search results on a single row.
const GRID_COLUMNS = {
  3: "grid-cols-2 sm:grid-cols-3",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
} as const;

export function ProductGrid({
  products,
  preloadCount = 0,
  columns = 3,
}: {
  products: Product[];
  preloadCount?: number;
  columns?: keyof typeof GRID_COLUMNS;
}) {
  return (
    <ul className={`grid gap-3 sm:gap-5 ${GRID_COLUMNS[columns]}`}>
      {products.map((product, i) => (
        <li key={product.id} className="flex">
          <div className="flex w-full flex-col [&>a]:flex-1">
            <ProductCard product={product} preload={i < preloadCount} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({
  count = 6,
  columns = 3,
}: {
  count?: number;
  columns?: keyof typeof GRID_COLUMNS;
}) {
  return (
    <div
      aria-hidden="true"
      className={`grid gap-3 sm:gap-5 ${GRID_COLUMNS[columns]}`}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-border">
          <div className="skeleton aspect-square rounded-none" />
          <div className="space-y-2 p-4">
            <div className="skeleton h-4 w-4/5" />
            <div className="skeleton h-4 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
