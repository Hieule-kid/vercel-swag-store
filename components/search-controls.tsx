"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { Category } from "@/lib/types";

const MIN_CHARS = 3;
const DEBOUNCE_MS = 400;

/**
 * The URL is the source of truth for search state (`?q=…&category=…`):
 * refreshing or sharing the link renders the same results on the server.
 */
export function SearchControls({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const urlQuery = searchParams.get("q") ?? "";
  const urlCategory = searchParams.get("category") ?? "";

  const [value, setValue] = useState(urlQuery);

  // Latest committed values, readable from timers without stale closures.
  const queryRef = useRef(urlQuery);
  const categoryRef = useRef(urlCategory);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the input in sync when the URL changes from the outside
  // (back/forward, a link to /search, "clear filters", ...).
  useEffect(() => {
    if (urlQuery !== queryRef.current) {
      queryRef.current = urlQuery;
      setValue(urlQuery);
    }
    categoryRef.current = urlCategory;
  }, [urlQuery, urlCategory]);

  useEffect(() => () => clearTimer(), []);

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function navigate(query: string, category: string, mode: "push" | "replace") {
    queryRef.current = query;
    categoryRef.current = category;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    const qs = params.toString();
    startTransition(() => {
      router[mode](qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function handleChange(next: string) {
    setValue(next);
    clearTimer();
    const trimmed = next.trim();

    if (trimmed === "") {
      // Input cleared: drop stale results immediately, no debounce.
      if (queryRef.current !== "") navigate("", categoryRef.current, "replace");
      return;
    }
    if (trimmed.length < MIN_CHARS) return;

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (trimmed !== queryRef.current) {
        navigate(trimmed, categoryRef.current, "replace");
      }
    }, DEBOUNCE_MS);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearTimer();
    const trimmed = value.trim();
    setValue(trimmed);
    navigate(trimmed, categoryRef.current, "push");
  }

  const showHint = value.trim().length > 0 && value.trim().length < MIN_CHARS;

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <div className="relative flex-1">
        <label htmlFor="search-input" className="sr-only">
          Search products
        </label>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="search-input"
          name="q"
          type="search"
          autoComplete="off"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search hoodies, bottles, stickers…"
          aria-describedby={showHint ? "search-hint" : undefined}
          className="h-11 w-full rounded-md border border-border bg-transparent pl-9 pr-10 text-sm outline-none transition-colors placeholder:text-muted focus:border-foreground"
        />
        {isPending && (
          <span
            role="status"
            aria-label="Searching"
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-border border-t-foreground"
          />
        )}
      </div>

      <div>
        <label htmlFor="category-select" className="sr-only">
          Category
        </label>
        <select
          id="category-select"
          name="category"
          value={urlCategory}
          onChange={(e) => {
            // Apply immediately; use the committed query so a half-typed
            // (not yet searched) value doesn't sneak in.
            navigate(queryRef.current, e.target.value, "push");
          }}
          className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-foreground sm:w-52"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.productCount})
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-85"
      >
        Search
      </button>

      {showHint && (
        <p id="search-hint" className="text-xs text-muted sm:hidden">
          Type {MIN_CHARS}+ characters or press Enter to search.
        </p>
      )}
    </form>
  );
}

/** Static placeholder shown in the shell while search params resolve. */
export function SearchControlsFallback() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 sm:flex-row">
      <div className="skeleton h-11 flex-1" />
      <div className="skeleton h-11 sm:w-52" />
      <div className="skeleton h-11 sm:w-28" />
    </div>
  );
}
