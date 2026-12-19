import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-28 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-muted">
        We couldn&apos;t find what you were looking for. It may have been moved or no longer exists.
      </p>
      <Link
        href="/search"
        className="mt-2 inline-flex h-11 items-center rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground"
      >
        Browse products
      </Link>
    </div>
  );
}
