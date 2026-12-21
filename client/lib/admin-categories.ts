import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export const adminCategoriesPath = "/dashboard/admin/categories";
const apiPath = "/api/admin/categories";
export type Category = { slug: string; name: string; active: boolean; revision: number };
export type CategoryFormState = { error?: string; saved?: Category };
type CategoryMutation =
  | { method: "POST"; origin: string | null; fields: { name: string; slug: string } }
  | { method: "PATCH"; origin: string | null; fields: { name: string; active: boolean; revision: number } };

async function requestCategories<T>(path: string, cookieHeader: string | null, mutation?: CategoryMutation): Promise<
  { ok: true; data: T } | { ok: false; status: number; error: string }
> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const headers = new Headers({ cookie });
  if (mutation) {
    headers.set("content-type", "application/json");
    if (mutation.origin) headers.set("origin", mutation.origin);
  }
  const unavailable = "Category management is temporarily unavailable.";
  try {
    const response = await fetch(serverApiUrl(path), {
      method: mutation?.method ?? "GET",
      headers,
      body: mutation && JSON.stringify(mutation.fields),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const data = await response.json();
    return response.ok
      ? { ok: true, data }
      : { ok: false, status: response.status, error: response.status < 500 && typeof data.error === "string" ? data.error : unavailable };
  } catch {
    return { ok: false, status: 503, error: unavailable };
  }
}

export function fetchAdminCategories(cookie: string | null) {
  return requestCategories<{ categories: Category[] }>(apiPath, cookie);
}

export function createCategory(cookie: string | null, origin: string | null, name: string, slug: string) {
  return requestCategories<{ category: Category }>(apiPath, cookie, { method: "POST", origin, fields: { name, slug } });
}

export function updateCategory(cookie: string | null, origin: string | null, slug: string, fields: { name: string; active: boolean; revision: number }) {
  return requestCategories<{ category: Category }>(`${apiPath}/${encodeURIComponent(slug)}`, cookie, { method: "PATCH", origin, fields });
}
