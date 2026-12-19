import { api } from "@/lib/api";
import type { Promotion } from "@/lib/types";

/**
 * DYNAMIC: the API returns a random promotion on every request, so this is
 * deliberately NOT cached. Without `use cache`, the fetch runs at request time
 * and the surrounding <Suspense> fallback is part of the static shell.
 */
export async function PromoBanner() {
  const res = await api<Promotion>("/promotions");
  if (!res.ok || !res.data.active) return null;
  const promo = res.data;
  // "AUTO" means the discount is applied automatically: no code to show.
  const hasCode = Boolean(promo.code) && promo.code.toUpperCase() !== "AUTO";

  return (
    <aside
      aria-label="Current promotion"
      className="flex flex-col gap-1 rounded-lg bg-accent px-4 py-3 text-center text-sm text-accent-foreground sm:flex-row sm:items-center sm:justify-center sm:gap-3"
    >
      <p>
        <strong className="font-semibold">{promo.title}</strong>
        <span className="opacity-80"> &mdash; {promo.description}</span>
      </p>
      {(hasCode || promo.discountPercent > 0) && (
        <p className="font-mono text-xs">
          {hasCode && (
            <>
              Use code{" "}
              <span className="rounded border border-current/40 px-1.5 py-0.5 font-semibold">
                {promo.code}
              </span>
            </>
          )}
          {hasCode && promo.discountPercent > 0 && <span> &middot; </span>}
          {promo.discountPercent > 0 && <span>{promo.discountPercent}% off</span>}
        </p>
      )}
    </aside>
  );
}

export function PromoBannerSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-[3.25rem] items-center justify-center rounded-lg bg-accent sm:h-11">
      <div className="h-3 w-64 max-w-[70%] animate-pulse rounded bg-accent-foreground/25" />
    </div>
  );
}
