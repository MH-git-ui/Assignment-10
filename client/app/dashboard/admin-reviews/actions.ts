"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminReviewsPath, requestReviewRemoval } from "../../../lib/admin-reviews";
import type { ReviewRemovalState } from "../../../lib/admin-reviews";
import { loginHref } from "../../../lib/auth-return";
import { myReviewsPath } from "../../../lib/product-reviews";
import { sellerReviewsPath } from "../../../lib/seller-reports";

export async function removeReview(productId: string, reviewId: string, revision: number, _previous: ReviewRemovalState, form: FormData): Promise<ReviewRemovalState> {
  const request = await headers();
  const result = await requestReviewRemoval(productId, reviewId, { reason: form.get("reason"), revision }, request.get("cookie"), request.get("origin"));
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminReviewsPath));
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409 || result.status === 404) revalidatePath(adminReviewsPath);
    return { error: result.error };
  }

  revalidatePath(adminReviewsPath);
  revalidatePath(`/products/${productId}`);
  revalidatePath("/explore");
  revalidatePath(myReviewsPath);
  revalidatePath(`${myReviewsPath}/${productId}`);
  revalidatePath(sellerReviewsPath);
  return { removed: true };
}
