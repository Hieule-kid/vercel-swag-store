import { getFeaturedProducts } from "@/lib/products";
import { ProductGrid } from "./product-card";

/** STATIC: cached with `use cache` (see lib/products.ts), part of the shell. */
export async function FeaturedProducts() {
  const products = await getFeaturedProducts();

  if (products.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted">
        Featured products are unavailable right now. Please try again shortly.
      </p>
    );
  }
  return <ProductGrid products={products} preloadCount={0} />;
}
