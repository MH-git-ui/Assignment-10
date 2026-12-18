import { SEARCH_QUERY_LIMIT } from "../../components/product-search";

export type SearchParams = Record<string, string | string[] | undefined>;

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  thumbnailUrl?: string;
  priceInMinorUnits: number;
  discountPriceInMinorUnits: number | null;
  effectivePriceInMinorUnits: number;
  seller: { id: string; displayName: string };
  fileType: string;
  averageRating: number;
  ratingCount: number;
};

type CatalogPage = {
  products: CatalogProduct[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
};

export const categories = ["Website templates", "UI kits", "Source code", "Graphics", "Illustrations", "E-books", "Presentation templates"];

const queryKeys = ["q", "category", "fileType", "minPrice", "maxPrice", "minRating", "sort", "pageSize", "page"] as const;
export type CatalogQuery = Partial<Record<(typeof queryKeys)[number], string>>;

export function readCatalogQuery(params: SearchParams): CatalogQuery {
  const query: CatalogQuery = {};
  for (const key of queryKeys) {
    const input = params[key];
    const value = (Array.isArray(input) ? input[0] : input)?.trim();
    if (value) query[key] = value;
  }

  if (query.q) query.q = query.q.slice(0, SEARCH_QUERY_LIMIT);
  if (query.category) query.category = query.category.toLowerCase().replace(/\s+/g, "-");
  if (query.fileType) query.fileType = query.fileType.toLowerCase().replace(/^\./, "");
  for (const key of ["minPrice", "maxPrice", "minRating"] as const) {
    if (query[key]?.startsWith(".")) query[key] = `0${query[key]}`;
  }

  return query;
}

export function categoryLabel(slug: string) {
  return categories.find((item) => item.toLowerCase().replaceAll(" ", "-") === slug)
    ?? slug.replaceAll("-", " ").replace(/^./, (letter) => letter.toUpperCase());
}

function catalogSearchParams(query: CatalogQuery) {
  const params = new URLSearchParams();
  for (const key of queryKeys) {
    const value = query[key];
    if (value) params.set(key, value);
  }
  return params;
}

export function exploreHref(query: CatalogQuery, page?: number) {
  const params = catalogSearchParams(query);
  if (page === 1) params.delete("page");
  else if (page !== undefined) params.set("page", String(page));
  const search = params.toString();
  return search ? `/explore?${search}` : "/explore";
}

export async function fetchCatalog(query: CatalogQuery): Promise<
  { status: "ok"; data: CatalogPage } | { status: "invalid" | "unavailable" }
> {
  try {
    const url = new URL("/api/products", process.env.PIXELMART_API_URL || "http://127.0.0.1:5000");
    url.search = catalogSearchParams(query).toString();
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7_000) });
    if (response.status === 400) return { status: "invalid" };
    if (!response.ok) return { status: "unavailable" };

    const data: CatalogPage = await response.json();
    if (!Array.isArray(data?.products) || !Number.isSafeInteger(data.pagination?.total)) {
      return { status: "unavailable" };
    }

    return { status: "ok", data };
  } catch {
    return { status: "unavailable" };
  }
}
