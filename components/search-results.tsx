import Link from "next/link";
import { Suspense } from "react";
import {
  DEFAULT_LIMIT,
  SEARCH_LIMIT,
  getCategories,
  getDefaultProducts,
  searchProducts,
} from "@/lib/products";
import { ProductGrid, ProductGridSkeleton } from "./product-card";

type SearchParamsInput = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * DYNAMIC boundary: reads `searchParams` (a request-time API). The inner
 * boundary is keyed by the query, so every new search shows the skeleton
 * while the server filters.
 */
export async function SearchBody({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}) {
  const sp = await searchParams;
  const query = first(sp.q).trim().slice(0, 100);
  const requested = first(sp.category);

  // Ignore unknown categories instead of sending the API an invalid value.
  const categories = await getCategories();
  const category = categories.some((c) => c.slug === requested) ? requested : "";

  return (
    <Suspense key={`${query}|${category}`} fallback={<ResultsSkeleton />}>
      <Results query={query} category={category} />
    </Suspense>
  );
}

async function Results({ query, category }: { query: string; category: string }) {
  const isSearch = query !== "" || category !== "";

  // Default state: a fixed set of products until the user searches.
  if (!isSearch) {
    const products = await getDefaultProducts();
    return (
      <section aria-labelledby="results-heading" className="space-y-5">
        <h2 id="results-heading" className="text-lg font-medium">
          Popular products
        </h2>
        {products.length > 0 ? (
          <ProductGrid products={products.slice(0, DEFAULT_LIMIT)} />
        ) : (
          <ErrorState />
        )}
      </section>
    );
  }

  const { products, total, failed } = await searchProducts(query, category);
  if (failed) return <ErrorState />;

  if (products.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-16 text-center"
      >
        <h2 className="text-lg font-semibold">No products found</h2>
        <p className="max-w-md text-muted">
          {query ? (
            <>
              Nothing matched <strong className="text-foreground">&ldquo;{query}&rdquo;</strong>
              {category && " in this category"}. Try a different keyword or clear the filters.
            </>
          ) : (
            "There are no products in this category yet."
          )}
        </p>
        <Link href="/search" className="text-sm font-medium underline underline-offset-4">
          Clear search
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="results-heading" className="space-y-5">
      <h2 id="results-heading" className="text-lg font-medium" aria-live="polite">
        {total > products.length
          ? `Showing ${products.length} of ${total} results`
          : `${total} result${total === 1 ? "" : "s"}`}
        {query && (
          <span className="text-muted"> for &ldquo;{query}&rdquo;</span>
        )}
      </h2>
      <ProductGrid products={products.slice(0, SEARCH_LIMIT)} columns={5} />
    </section>
  );
}

function ErrorState() {
  return (
    <p role="alert" className="rounded-xl border border-border p-8 text-center text-muted">
      We couldn&apos;t load products right now. Please try again in a moment.
    </p>
  );
}

export function ResultsSkeleton() {
  return (
    <div role="status" aria-label="Loading results" className="space-y-5">
      <div className="skeleton h-6 w-40" />
      <ProductGridSkeleton count={5} columns={5} />
    </div>
  );
}
