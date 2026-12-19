import { Suspense } from "react";
import { SearchControlsFallback } from "@/components/search-controls";
import { SearchControlsLoader } from "@/components/search-controls-loader";
import { ResultsSkeleton, SearchBody } from "@/components/search-results";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Search products",
  description: "Search the Vercel Swag Store catalog by keyword and category.",
  path: "/search",
});

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="space-y-8 py-8 sm:py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Search</h1>
        <p className="text-muted">Find swag by name, then narrow it down by category.</p>
      </header>

      <Suspense fallback={<SearchControlsFallback />}>
        <SearchControlsLoader />
      </Suspense>

      <Suspense fallback={<ResultsSkeleton />}>
        <SearchBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
