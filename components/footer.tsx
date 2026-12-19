import { cacheLife } from "next/cache";
import { SITE_NAME } from "@/lib/metadata";

export async function Footer() {
  // Cached so the current year is computed once and baked into the static shell.
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; {year} {SITE_NAME}. All rights reserved.
        </p>
        <p>A fictional store built with Next.js 16 Cache Components.</p>
      </div>
    </footer>
  );
}
