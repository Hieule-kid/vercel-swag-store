import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "./logo";
import { CartIndicator, CartLink } from "./cart-indicator";
import { SITE_NAME } from "@/lib/metadata";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:gap-8 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <LogoMark />
          <span className="hidden sm:inline">{SITE_NAME}</span>
          <span className="sm:hidden">Swag Store</span>
        </Link>

        <nav aria-label="Main" className="flex flex-1 items-center gap-1 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-muted transition-colors hover:bg-subtle hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* The cart count depends on the visitor's cookie, so it streams in. */}
        <Suspense fallback={<CartLink count={0} />}>
          <CartIndicator />
        </Suspense>
      </div>
    </header>
  );
}
