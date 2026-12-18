import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";
import type { CatalogProduct } from "./catalog-api";

export type ManagedStatus = "pending" | "approved" | "rejected" | "archived";
export type ProductStatusFilter = ManagedStatus | "all";
export type ManagementRole = "admin" | "seller";
export type ModerationAction = "approve" | "reject" | "archive" | "delete";

export type ManagedProduct = CatalogProduct & {
  shortDescription: string;
  createdAt: string;
  totalSales: number;
  status: ManagedStatus;
  revision: number;
  rejectionReason: string | null;
  moderatedAt: string | null;
};

export type ManagedProductDetail = ManagedProduct & {
  description: string;
  fileSizeBytes: number;
  previewImageUrls: string[];
  tags: string[];
  software: string[];
  updatedAt: string | null;
  hasProductFile: boolean;
};

type ManagedList = { products: ManagedProduct[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
type ManagementResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export const productFilters: { value: ProductStatusFilter; label: string }[] = [
  { value: "all", label: "All" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" }, { value: "archived", label: "Archived" },
];

export type ManagementFilters = { status: ProductStatusFilter; q: string; page: number };

export function readProductFilters(status?: string, q?: string, page?: string): ManagementFilters {
  return {
    status: productFilters.find(({ value }) => value === status)?.value ?? "all",
    q: typeof q === "string" ? q.trim().slice(0, 120) : "",
    page: typeof page === "string" && /^\d+$/.test(page) && Number(page) >= 1 && Number(page) <= 1_000_000 ? Number(page) : 1,
  };
}

export function managementHref(role: ManagementRole, filters: ManagementFilters, id?: string, edit = false) {
  const search = new URLSearchParams();
  if (filters.status !== "all") search.set("status", filters.status);
  if (filters.q) search.set("q", filters.q);
  if (filters.page > 1) search.set("page", String(filters.page));
  return `/dashboard/${role}/products${id ? `/${id}${edit ? "/edit" : ""}` : ""}${search.size ? `?${search}` : ""}`;
}

async function managementRequest<T>(path: string, cookieHeader: string | null, mutation?: { body: unknown; origin: string | null }): Promise<ManagementResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const headers = new Headers({ cookie });
  if (mutation) {
    headers.set("content-type", "application/json");
    if (mutation.origin) headers.set("origin", mutation.origin);
  }
  try {
    const response = await fetch(serverApiUrl(path), {
      headers, method: mutation ? "POST" : "GET", body: mutation ? JSON.stringify(mutation.body) : undefined,
      cache: "no-store", signal: AbortSignal.timeout(8_000),
    });
    const data = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: response.status < 500 && typeof data.error === "string" ? data.error : "Product management is temporarily unavailable." };
    return { ok: true, data };
  } catch {
    return { ok: false, status: 503, error: "Product management is temporarily unavailable." };
  }
}

export function fetchManagedProducts(role: ManagementRole, filters: ManagementFilters, cookie: string | null) {
  const search = new URLSearchParams({ status: filters.status, q: filters.q, page: String(filters.page) });
  return managementRequest<ManagedList>(`/api/${role}/products?${search}`, cookie);
}

export function fetchManagedProduct(role: ManagementRole, id: string, cookie: string | null) {
  return managementRequest<{ product: ManagedProductDetail }>(`/api/${role}/products/${encodeURIComponent(id)}`, cookie);
}

export function requestModeration(id: string, cookie: string | null, origin: string | null, body: unknown) {
  return managementRequest<{ product: { id: string; status: ManagedStatus; revision: number; deleted: boolean } }>(`/api/admin/products/${encodeURIComponent(id)}/moderate`, cookie, { origin, body });
}

export function requestSellerManagement(id: string, cookie: string | null, origin: string | null, body: unknown) {
  return managementRequest<{ product: { id: string; status: ManagedStatus; revision: number; deleted: boolean } }>(`/api/seller/products/${encodeURIComponent(id)}/manage`, cookie, { origin, body });
}
