import { authCookies } from "./auth-server";
import { readReviewPage } from "./product-reviews";
import type { BuyerReview } from "./product-reviews";
import { serverApiUrl } from "./server-api";

export const adminReviewsPath = "/dashboard/admin/reviews";
const reviewsApiPath = "/api/admin/reviews";
export const adminReviewStatuses = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "removed", label: "Removed" },
] as const;

type ReviewStatus = (typeof adminReviewStatuses)[number]["value"];
export type AdminReviewFilters = { status: ReviewStatus; page: number };
export type AdminReviewRow = {
  productId: string;
  productName: string;
  productStatus: "pending" | "approved" | "rejected" | "archived";
  productDeleted: boolean;
  review: BuyerReview & { removal?: { reason: string; removedAt: string } };
};
type AdminReviewPage = { reviews: AdminReviewRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
export type ReviewRemovalState = { error?: string; removed?: boolean };
type ReviewRemovalRequest = { reason: FormDataEntryValue | null; revision: number };
type ReviewResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export function readAdminReviewFilters(status: unknown, page: unknown): AdminReviewFilters {
  return { status: adminReviewStatuses.find(({ value }) => value === status)?.value ?? "all", page: readReviewPage(page) };
}

function reviewQuery({ status, page }: AdminReviewFilters) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `?${params}` : "";
}

export function adminReviewsHref(filters: AdminReviewFilters) {
  return `${adminReviewsPath}${reviewQuery(filters)}`;
}

async function adminReviewRequest<T>(path: string, cookieHeader: string | null, mutation?: {
  origin: string | null;
  body: ReviewRemovalRequest;
}): Promise<ReviewResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const headers = new Headers({ cookie });
  if (mutation) {
    headers.set("content-type", "application/json");
    if (mutation.origin) headers.set("origin", mutation.origin);
  }
  const unavailable = "Review management is temporarily unavailable.";
  try {
    const response = await fetch(serverApiUrl(path), {
      method: mutation ? "POST" : "GET",
      headers,
      body: mutation ? JSON.stringify(mutation.body) : undefined,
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

export function fetchAdminReviews(filters: AdminReviewFilters, cookie: string | null) {
  return adminReviewRequest<AdminReviewPage>(`${reviewsApiPath}${reviewQuery(filters)}`, cookie);
}

export function requestReviewRemoval(productId: string, reviewId: string, body: ReviewRemovalRequest, cookie: string | null, origin: string | null) {
  return adminReviewRequest<{ removed: boolean; alreadyRemoved: boolean }>(
    `${reviewsApiPath}/${encodeURIComponent(productId)}/${encodeURIComponent(reviewId)}/remove`, cookie, { body, origin },
  );
}
