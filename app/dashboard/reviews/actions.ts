"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { changeReview, myReviewsPath } from "../../../lib/product-reviews";

export type ReviewState = { error?: string };
type ReviewVersion = { id: string; revision: number };

export async function submitReview(productId: string, method: "POST" | "PATCH" | "DELETE", version: ReviewVersion | null, _previous: ReviewState, form: FormData): Promise<ReviewState> {
  const request = await headers();
  const result = await changeReview(request.get("cookie"), request.get("origin"), productId, method, {
    ...version, ...(method === "DELETE" ? {} : { rating: Number(form.get("rating")), comment: form.get("comment") }),
  });
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(`${myReviewsPath}/${productId}`));
    if (result.status === 409) revalidatePath(`${myReviewsPath}/${productId}`);
    return { error: result.status >= 500 ? "Reviews are temporarily unavailable. Try again." : result.error };
  }
  revalidatePath(myReviewsPath);
  revalidatePath(`${myReviewsPath}/${productId}`);
  revalidatePath(`/products/${productId}`);
  revalidatePath("/explore");
  redirect(myReviewsPath);
}
