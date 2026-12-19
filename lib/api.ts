import "server-only";

const BASE_URL =
  process.env.SWAG_API_URL ?? "https://vercel-swag-store-api.vercel.app/api";

export type ApiResult<T> =
  | { ok: true; data: T; headers: Headers; total?: number }
  | { ok: false; status: number; code: string; message: string };

/**
 * Thin wrapper around the Swag Store API.
 *
 * It does NOT opt into any caching itself. Callers decide:
 *  - wrap it in a `'use cache'` function for static-ish data, or
 *  - call it from a component inside <Suspense> for dynamic data.
 */
export async function api<T>(
  path: string,
  init: RequestInit & { cartToken?: string } = {},
): Promise<ApiResult<T>> {
  const { cartToken, headers, ...rest } = init;
  const finalHeaders = new Headers(headers);
  const bypass = process.env.SWAG_API_BYPASS_TOKEN;
  if (bypass) finalHeaders.set("x-vercel-protection-bypass", bypass);
  if (cartToken) finalHeaders.set("x-cart-token", cartToken);
  if (rest.body && !finalHeaders.has("content-type")) {
    finalHeaders.set("content-type", "application/json");
  }

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
    });
    const json = (await res.json().catch(() => null)) as
      | { success: true; data: T; meta?: { pagination?: { total?: number } } }
      | { success: false; error: { code: string; message: string } }
      | null;

    if (res.ok && json && json.success) {
      return {
        ok: true,
        data: json.data,
        headers: res.headers,
        total: json.meta?.pagination?.total,
      };
    }
    return {
      ok: false,
      status: res.status,
      code: json && !json.success ? json.error.code : "UNKNOWN",
      message:
        json && !json.success ? json.error.message : `Request failed (${res.status})`,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      code: "NETWORK_ERROR",
      message: "Could not reach the store API.",
    };
  }
}
