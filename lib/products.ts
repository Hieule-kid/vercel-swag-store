import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api, type ApiResult } from "./api";
import type { Category, Product } from "./types";

/**
 * Catalog data is slow-moving, so it is cached with `use cache`.
 * Everything in here becomes part of the static shell at build time and is
 * refreshed in the background according to its `cacheLife`.
 *
 * Failures are THROWN, never returned as empty values: a cached `[]` / `null`
 * from one flaky API call would be served for hours, whereas an error thrown
 * inside a `use cache` function is not cached, so the next request retries.
 * Only a genuine 404 is a cacheable "not found" answer (`getProduct`).
 */
function unwrap<T>(res: ApiResult<T>, what: string): T {
  if (!res.ok) throw new Error(`Could not load ${what}: ${res.message}`);
  return res.data;
}


/** Maximum number of results shown for an explicit search. */
export const SEARCH_LIMIT = 5;
/** Number of products shown on /search before any search is performed. */
export const DEFAULT_LIMIT = 6;

export async function getFeaturedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "featured-products");

  return unwrap(
    await api<Product[]>("/products?featured=true&limit=6"),
    "featured products",
  );
}

export async function getProduct(idOrSlug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${idOrSlug}`);

  const res = await api<Product>(`/products/${encodeURIComponent(idOrSlug)}`);
  if (!res.ok && res.status === 404) return null; // real "not found": cacheable
  return unwrap(res, `product "${idOrSlug}"`);
}

export async function getAllProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const products = unwrap(await api<Product[]>("/products?limit=100"), "product list");
  return products.map((p) => p.slug);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  cacheTag("categories");

  return unwrap(await api<Category[]>("/categories"), "categories");
}

export type SearchResult = {
  products: Product[];
  total: number;
  failed: boolean;
};

/**
 * Server-side filtering. The cache key is (query, category), so repeated
 * searches (and shared URLs) are served from the cache for a short while.
 */
export async function searchProducts(
  query: string,
  category: string,
): Promise<SearchResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", "search");

  const params = new URLSearchParams({ limit: String(SEARCH_LIMIT) });
  if (query) params.set("search", query);
  if (category) params.set("category", category);

  const res = await api<Product[]>(`/products?${params}`);
  if (!res.ok) return { products: [], total: 0, failed: true };
  return {
    products: res.data,
    total: res.total ?? res.data.length,
    failed: false,
  };
}

export async function getDefaultProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  return unwrap(
    await api<Product[]>(`/products?limit=${DEFAULT_LIMIT}`),
    "products",
  );
}
