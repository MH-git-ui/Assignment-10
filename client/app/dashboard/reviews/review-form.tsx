"use client";

import type { FormEvent } from "react";
import { useActionState } from "react";
import type { BuyerReview } from "../../../lib/product-reviews";
import { submitReview } from "./actions";

export function ReviewForm({ productId, review, eligible }: { productId: string; review: BuyerReview | null; eligible: boolean }) {
  const version = review ? { id: review.id, revision: review.revision } : null;
  const [saveState, save, saving] = useActionState(submitReview.bind(null, productId, review ? "PATCH" : "POST", version), {});
  const [deleteState, remove, removing] = useActionState(submitReview.bind(null, productId, "DELETE", version), {});
  const pending = saving || removing;

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Delete your review?")) event.preventDefault();
  }

  return <div className="review-controls">
    {eligible && <form className="review-form" action={save} aria-busy={saving}>
      <label>Rating
        <select name="rating" defaultValue={review?.rating ?? ""} required disabled={pending}>
          <option value="" disabled>Select a rating</option>
          {[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}
        </select>
      </label>
      <label>Comment<textarea name="comment" rows={5} maxLength={1000} defaultValue={review?.comment ?? ""} required disabled={pending} /></label>
      {saveState.error && <p className="review-error" role="alert">{saveState.error}</p>}
      <button className="review-primary" disabled={pending}>{saving ? "Saving…" : review ? "Save changes" : "Post review"}</button>
    </form>}
    {review && <form action={remove} onSubmit={confirmDelete} className="review-delete-form" aria-busy={removing}>
      {deleteState.error && <p className="review-error" role="alert">{deleteState.error}</p>}
      <button type="submit" className="review-delete" disabled={pending}>{removing ? "Deleting…" : "Delete review"}</button>
    </form>}
  </div>;
}
