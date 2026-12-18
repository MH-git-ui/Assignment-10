import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export type ProductOptions = {
  categories: { slug: string; name: string }[];
  allowedFileTypes: string[];
  maxProductBytes: number;
};

export type SubmittedProduct = { id: string; name: string; status: "pending" | "approved" | "rejected" | "archived" };

export async function fetchProductOptions(cookieHeader: string | null): Promise<{ ok: true; options: ProductOptions } | { ok: false; status: number; error: string }> {
  const cookie = authCookies(cookieHeader);
  try {
    const response = await fetch(serverApiUrl("/api/seller/products/options"), {
      headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(7_000),
    });
    const data = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: data.error ?? "Product submission is temporarily unavailable." };
    return { ok: true, options: data };
  } catch {
    return { ok: false, status: 503, error: "Product submission is temporarily unavailable." };
  }
}
