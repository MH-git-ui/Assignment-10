import { cache } from "react";
import { authCookies } from "./auth-server";
import { requestProducts } from "./catalog-api";
import type { CatalogProduct } from "./catalog-api";
import { serverApiUrl } from "./server-api";

export type PublicStore = {
  id: string;
  storeName: string;
  image: string;
  bio: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
};

export type SellerProfile = PublicStore & { name: string; revision: number };
export type ProfileFields = Omit<SellerProfile, "id" | "storeName">;
export type ProfileActionState = { profile?: SellerProfile; error?: string; conflict?: boolean };

export const sellerProfilePath = "/dashboard/seller/profile";

export function storeHref(id: string, page = 1) {
  return `/stores/${id}${page > 1 ? `?page=${page}` : ""}`;
}

type ProfileResult =
  | { ok: true; profile: SellerProfile }
  | { ok: false; status: number; message: string };

export async function requestSellerProfile(cookieHeader: string | null, edit?: { fields: ProfileFields; origin: string | null }): Promise<ProfileResult> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, message: "Log in to continue." };
  const unavailable = { ok: false, status: 503, message: "Your seller profile is temporarily unavailable." } as const;
  const headers = new Headers({ cookie });
  if (edit) {
    headers.set("content-type", "application/json");
    if (edit.origin) headers.set("origin", edit.origin);
  }

  try {
    const response = await fetch(serverApiUrl("/api/seller/profile"), {
      method: edit ? "PATCH" : "GET",
      body: edit ? JSON.stringify(edit.fields) : undefined,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(7_000),
    });
    if (response.status >= 500) return unavailable;
    const data: { profile?: SellerProfile; error?: string } = await response.json();
    if (!response.ok) return { ok: false, status: response.status, message: data.error ?? "Couldn’t load your seller profile." };
    return data.profile ? { ok: true, profile: data.profile } : unavailable;
  } catch {
    return unavailable;
  }
}

type StoreData = {
  store: PublicStore;
  products: CatalogProduct[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
};

type StoreResult =
  | { status: "ok"; data: StoreData }
  | { status: "missing" }
  | { status: "unavailable" };

export const fetchStore = cache(async (id: string, page: number): Promise<StoreResult> => {
  if (!/^[a-f\d]{24}$/i.test(id)) return { status: "missing" };

  try {
    const response = await requestProducts(`/api/stores/${id}`, new URLSearchParams({ page: String(page) }));
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };
    const data: StoreData = await response.json();
    if (data.store?.id !== id.toLowerCase() || !Array.isArray(data.products) || !data.pagination) return { status: "unavailable" };
    return { status: "ok", data };
  } catch {
    return { status: "unavailable" };
  }
});
