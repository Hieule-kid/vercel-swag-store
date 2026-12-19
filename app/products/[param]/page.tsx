import Link from "next/link";
import { Suspense } from "react";
import { ProductDetails, ProductDetailsSkeleton } from "@/components/product-details";
import { pageMetadata } from "@/lib/metadata";
import { getAllProductSlugs, getProduct } from "@/lib/products";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((param) => ({ param }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[param]">) {
  const { param } = await params;
  const product = await getProduct(param);
  if (!product) return { title: "Product not found" };

  return pageMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${product.slug}`,
    images: product.images,
  });
}

export default function ProductPage({ params }: PageProps<"/products/[param]">) {
  // Do NOT await `params` here: pass the promise to a suspended child so the
  // App Shell is shared by every product link (instant navigations).
  return (
    <article className="py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link href="/search" className="hover:text-foreground">
          &larr; All products
        </Link>
      </nav>

      <Suspense fallback={<ProductDetailsSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </article>
  );
}
