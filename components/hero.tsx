import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { getFeaturedProducts } from "@/lib/products";
import { LogoMark } from "./logo";

/**
 * STATIC: the hero visual is the first featured product, read through the same
 * `use cache` function as the featured grid, so it is part of the shell and
 * costs no extra request.
 */
export async function Hero() {
  const [featured] = await getFeaturedProducts();

  return (
    <section className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
      <div>
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">
          <span className="size-1.5 rounded-full bg-success" />
          New drops every week
        </p>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          Gear for developers who ship.
        </h1>
        <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted">
          Minimal, durable and unmistakably Vercel. Tees, bottles, desk setups and more &mdash;
          designed to look good in the office and on the plane to the next conference.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/search"
            className="inline-flex h-11 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-85"
          >
            Shop the collection
          </Link>
          <Link
            href="#featured"
            className="inline-flex h-11 items-center justify-center rounded-md border border-border px-6 text-sm font-medium transition-colors hover:bg-subtle"
          >
            See featured
          </Link>
        </div>
      </div>

      {featured ? (
        <Link
          href={`/products/${featured.slug}`}
          className="group relative mx-auto block aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-border bg-subtle"
        >
          <Image
            src={featured.images[0]}
            alt={featured.name}
            fill
            preload
            sizes="(min-width: 1024px) 448px, (min-width: 640px) 448px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12 text-white">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-white/70">Featured</p>
              <p className="truncate text-sm font-medium">{featured.name}</p>
            </div>
            <p className="shrink-0 text-sm font-medium">{formatPrice(featured.price)}</p>
          </div>
        </Link>
      ) : (
        <HeroIllustration />
      )}
    </section>
  );
}

function HeroIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-border bg-subtle"
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="hero-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--foreground)" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--foreground)" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <polygon
            key={i}
            points={`200,${70 + i * 34} ${320 - i * 24},${300 - i * 10} ${80 + i * 24},${300 - i * 10}`}
            fill="none"
            stroke="url(#hero-fade)"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <LogoMark className="absolute left-1/2 top-1/2 size-20 -translate-x-1/2 -translate-y-[45%] text-foreground drop-shadow-lg" />
    </div>
  );
}
