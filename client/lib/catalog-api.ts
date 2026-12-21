import { cache } from "react";
import { serverApiUrl } from "./server-api";

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  categoryName?: string | null;
  thumbnailUrl?: string;
  priceInMinorUnits: number;
  discountPriceInMinorUnits: number | null;
  effectivePriceInMinorUnits: number;
  seller: { id: string; displayName: string };
  fileType: string;
  averageRating: number;
  ratingCount: number;
};

type ProductDetails = CatalogProduct & {
  shortDescription: string;
  description: string;
  previewImageUrls: string[];
  fileSizeBytes: number;
  software: string[];
  tags: string[];
  updatedAt: string | null;
};

export function requestProducts(path = "/api/products", search?: URLSearchParams) {
  const url = serverApiUrl(path);
  if (search) url.search = search.toString();
  return fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7_000) });
}

export type CatalogCategory = { slug: string; name: string };

export async function fetchCatalogCategories(): Promise<CatalogCategory[] | null> {
  try {
    const response = await requestProducts("/api/products/categories");
    if (!response.ok) return null;
    const { categories } = await response.json();
    if (!Array.isArray(categories) || !categories.every(
      (category) => typeof category?.slug === "string" && typeof category.name === "string",
    )) return null;
    return categories;
  } catch {
    return null;
  }
}

type ProductResult =
  | { status: "ok"; product: ProductDetails }
  | { status: "missing" }
  | { status: "unavailable" };

export const fetchProduct = cache(async (id: string): Promise<ProductResult> => {
  if (!/^[a-f\d]{24}$/i.test(id)) return { status: "missing" };

  try {
    const response = await requestProducts(`/api/products/${id}`);
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };

    const { product }: { product?: ProductDetails } = await response.json();
    if (product?.id !== id.toLowerCase()) return { status: "unavailable" };
    return { status: "ok", product };
  } catch {
    return { status: "unavailable" };
  }
});
