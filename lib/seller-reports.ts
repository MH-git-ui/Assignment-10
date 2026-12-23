import { authCookies } from "./auth-server";
import { dashboardHref } from "./roles";
import { serverApiUrl } from "./server-api";
import type { ProductReview } from "./product-reviews";

export type SellerReport = "sales" | "earnings";
export type ReportAmounts = { grossInMinorUnits: number; commissionInMinorUnits: number; netInMinorUnits: number };
type Sale = ReportAmounts & { orderId: string; productId: string; productName: string; quantity: number; paidAt: string; currency: string };
type Earnings = ReportAmounts & { currency: string; unitsSold: number };
type History = Earnings & { month: string };
type ReportPage = { page: number; hasNext: boolean; commissionPercent: number };
type ReportResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };
type SellerOverview = {
  products: { total: number; approved: number; pending: number; rejected: number; averageRating: number | null };
  totalSales: number;
  monthlySales: { month: string; unitsSold: number }[];
  earnings: { currency: string; netInMinorUnits: number; monthly: { month: string; netInMinorUnits: number }[] }[];
  bestSellers: { productId: string; name: string; unitsSold: number }[];
  commissionPercent: number;
};
type ReviewProductOption = { productId: string; name: string; status: string };
type SellerReviewPage = {
  products: ReviewProductOption[];
  reviews: (ReviewProductOption & { thumbnailUrl?: string; review: ProductReview })[];
  page: number;
  total: number;
  hasNext: boolean;
};

export function sellerReportHref(report: SellerReport, page: number) {
  return dashboardHref("seller", report) + (page > 1 ? `?page=${page}` : "");
}

async function readSellerReport<T>(report: SellerReport | "overview" | "reviews", search: URLSearchParams, cookieHeader: string | null): Promise<ReportResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const unavailable = { ok: false, status: 503, error: "Seller reports are temporarily unavailable." } as const;
  try {
    const response = await fetch(serverApiUrl(`/api/seller/${report}${search.size ? `?${search}` : ""}`), {
      headers: { cookie }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8_000),
    });
    if (response.status >= 500) return unavailable;
    const data = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: typeof data.error === "string" ? data.error : unavailable.error };
    return { ok: true, data };
  } catch {
    return unavailable;
  }
}

export function readSellerOverview(cookie: string | null) {
  return readSellerReport<SellerOverview>("overview", new URLSearchParams(), cookie);
}

export function readSellerSales(cookie: string | null, page: number) {
  return readSellerReport<ReportPage & { sales: Sale[] }>("sales", new URLSearchParams({ page: String(page) }), cookie);
}

export function readSellerEarnings(cookie: string | null, page: number) {
  return readSellerReport<ReportPage & { totals: Earnings[]; history: History[] }>("earnings", new URLSearchParams({ page: String(page) }), cookie);
}

export type SellerReviewFilters = { product: string; rating: string };
export const sellerReviewsPath = dashboardHref("seller", "reviews");

export function readSellerReviewFilters(product: unknown, rating: unknown): SellerReviewFilters {
  return {
    product: typeof product === "string" && /^[a-f\d]{24}$/i.test(product) ? product.toLowerCase() : "",
    rating: typeof rating === "string" && /^[1-5]$/.test(rating) ? rating : "",
  };
}

function sellerReviewSearch(filters: SellerReviewFilters, page: number) {
  const search = new URLSearchParams();
  if (filters.product) search.set("product", filters.product);
  if (filters.rating) search.set("rating", filters.rating);
  if (page > 1) search.set("page", String(page));
  return search;
}

export function sellerReviewsHref(filters: SellerReviewFilters, page: number) {
  const search = sellerReviewSearch(filters, page);
  return sellerReviewsPath + (search.size ? `?${search}` : "");
}

export function readSellerReviews(cookie: string | null, filters: SellerReviewFilters, page: number) {
  return readSellerReport<SellerReviewPage>("reviews", sellerReviewSearch(filters, page), cookie);
}
