"use client";

import { useEffect } from "react";

/**
 * Route-level error boundary (must be a Client Component).
 *
 * - `error` is typed `unknown`: client code can throw anything, so narrow it
 *   with `instanceof Error` before reading `message` / `digest`.
 * - `retry()` re-fetches and re-renders the segment (unlike the old `reset()`,
 *   which cannot recover from a Server Component error).
 * - Named `ErrorBoundary` so it does not shadow the global `Error`.
 */
export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Root error boundary caught:", error);
  }, [error]);

  // Never show raw messages from the server; the digest matches server logs.
  const digest =
    error instanceof Error && "digest" in error ? String(error.digest) : undefined;

  return (
    <div className="flex flex-col items-center gap-4 py-28 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="max-w-md text-muted">An unexpected error occurred. Please try again.</p>
      {digest && <p className="font-mono text-xs text-muted">Error ID: {digest}</p>}
      <button
        type="button"
        onClick={() => retry()}
        className="inline-flex h-11 items-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground"
      >
        Try again
      </button>
    </div>
  );
}
