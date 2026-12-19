import { Suspense } from "react";
import { Hero } from "@/components/hero";
import { FeaturedProducts } from "@/components/featured-products";
import { ProductGridSkeleton } from "@/components/product-card";
import { PromoBanner, PromoBannerSkeleton } from "@/components/promo-banner";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Vercel Swag Store — Official Vercel merchandise",
  absoluteTitle: true,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <div className="pt-4">
        <Suspense fallback={<PromoBannerSkeleton />}>
          <PromoBanner />
        </Suspense>
      </div>

      <Hero />

      <section id="featured" aria-labelledby="featured-heading" className="scroll-mt-24">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="featured-heading" className="text-2xl font-semibold tracking-tight">
            Featured products
          </h2>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={6} />}>
          <FeaturedProducts />
        </Suspense>
      </section>
    </>
  );
}
