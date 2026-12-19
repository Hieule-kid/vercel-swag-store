import { Suspense } from "react";
import { CartView, CartViewSkeleton } from "@/components/cart-view";
import { pageMetadata } from "@/lib/metadata";

export const metadata = {
  ...pageMetadata({
    title: "Your cart",
    description: "Review the items in your Vercel Swag Store cart.",
    path: "/cart",
  }),
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="py-8 sm:py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Your cart</h1>
      <Suspense fallback={<CartViewSkeleton />}>
        <CartView />
      </Suspense>
    </div>
  );
}
