import { buyerRequest } from "./buyer-checkout";
import { requestProducts } from "./catalog-api";

export type ProductReview = { id: string; reviewerName: string; rating: number; comment: string; createdAt: string; updatedAt: string };
export type BuyerReview = ProductReview & { revision: number };
export type ReviewProduct = { productId: string; name: string; thumbnailUrl?: string; listed: boolean };
export type ReviewPage = { reviews: ProductReview[]; total: number; page: number; hasNext: boolean };

export const myReviewsPath = "/dashboard/buyer/reviews";

export function readReviewPage(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

export function myReviewsHref(page: number) {
  return page > 1 ? `${myReviewsPath}?page=${page}` : myReviewsPath;
}

export async function readProductReviews(productId: string, page: number): Promise<ReviewPage | null> {
  try {
    const response = await requestProducts(`/api/products/${encodeURIComponent(productId)}/reviews`, new URLSearchParams({ page: String(page) }));
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export function readBuyerReviews(cookie: string | null, page: number) {
  return buyerRequest<{ reviews: (ReviewProduct & { review: BuyerReview })[]; page: number; hasNext: boolean }>(`/reviews?page=${page}`, cookie);
}

export function readBuyerReview(cookie: string | null, productId: string) {
  return buyerRequest<{ product: ReviewProduct; review: BuyerReview | null; eligible: boolean }>(`/reviews/${encodeURIComponent(productId)}`, cookie);
}

export function changeReview(cookie: string | null, origin: string | null, productId: string, method: "POST" | "PATCH" | "DELETE", body: unknown) {
  return buyerRequest<{ saved: boolean }>(`/reviews/${encodeURIComponent(productId)}`, cookie, { method, origin, body });
}
