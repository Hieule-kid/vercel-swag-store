# Vercel Swag Store

A fictional storefront built with **Next.js 16** to demonstrate modern React Server Component
patterns: Cache Components (`use cache`), Suspense boundaries, Server Actions, and the split
between static and dynamic data.

```bash
cp .env.example .env.local   # add SWAG_API_BYPASS_TOKEN
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

### API access token

The Swag Store API is protected by Vercel Deployment Protection. Per the
[API docs](https://vercel-swag-store-api.vercel.app/api/docs#description/introduction), every
request must send the bypass token in the `x-vercel-protection-bypass` header; without it the API
answers `403 Forbidden`. The token is issued together with the API base URL when the assignment
starts, so it is **not committed** to this repository. Put it in `.env.local` as
`SWAG_API_BYPASS_TOKEN` (see `.env.example`). It is only read on the server (`lib/api.ts`) and is
never exposed to the browser.

## Static vs. dynamic

Cache Components is enabled in `next.config.ts`. Every route is a **Partial Prerender**: a static
shell served instantly, with dynamic holes streamed in behind `<Suspense>`.

| Where | Data | Strategy |
| --- | --- | --- |
| Home – featured products | catalog | `'use cache'` + `cacheLife('hours')` (`lib/products.ts`) |
| Home – promo banner | random promotion per request | **uncached** fetch in `<Suspense>` |
| Product – details, metadata | catalog | `'use cache'` + `generateStaticParams` (all products prerendered) |
| Product – stock, quantity, Add to Cart | changes on every request | **uncached** fetch in `<Suspense>` (`components/purchase-panel.tsx`) |
| Search – category options | categories | `'use cache'` + `cacheLife('days')` |
| Search – results | `searchParams` | `'use cache'` keyed by `(query, category)`, rendered in a keyed `<Suspense>` |
| Header – cart badge, `/cart` | per-visitor cookie | request-time (`cookies()`) in `<Suspense>` |
| Footer – year | static | `'use cache'` so `new Date()` is baked into the shell |

## Cart

- Server Actions (`app/actions/cart.ts`): `addToCart` (with `useActionState`), `updateCartItem`,
  `removeCartItem`. They call `refresh()` so the dynamic parts (header badge, cart page) re-render.
- The API identifies carts by an anonymous token. It is stored in an **httpOnly session cookie**
  (no `maxAge`), so it survives refreshes/navigation within the browser session. If the API
  reports the cart expired (24h inactivity), a new one is created transparently.
- The quantity selector is bounded by the stock shown, and the Add to Cart button is disabled
  when the product is out of stock.

## Search

The URL is the source of truth (`/search?q=…&category=…`), so refresh/share works and results are
filtered on the server. The client controls (`components/search-controls.tsx`):

- auto-search after **3+ characters**, debounced (400 ms), reset on every keystroke;
- Enter / the Search button submits any query;
- clearing the input removes `q` immediately (no stale results);
- a transition spinner in the input + a skeleton in the results while searching.

Up to 5 results are shown; with no query or category, a default set of products is shown.

## Metadata

Defaults (title template, description, Open Graph, Twitter, `metadataBase`) live in
`app/layout.tsx`; each page overrides them via `lib/metadata.ts` (Open Graph is replaced, not
merged, by pages, so the helper rebuilds it). Product pages use the product name/description/image.
`app/opengraph-image.tsx` generates the default share image.
