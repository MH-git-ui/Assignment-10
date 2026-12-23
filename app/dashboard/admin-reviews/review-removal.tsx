"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { AdminReviewRow } from "../../../lib/admin-reviews";
import { removeReview } from "./actions";

const maxModerationReasonLength = 500;

export function ReviewRemoval({ productId, productName, review }: Pick<AdminReviewRow, "productId" | "productName" | "review">) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const heading = useId();
  const context = useId();
  const [reason, setReason] = useState("");
  const [state, submit, pending] = useActionState(removeReview.bind(null, productId, review.id, review.revision), {});

  useEffect(() => {
    if (state.removed) dialog.current?.close();
  }, [state.removed]);

  return (
    <>
      <button
        className="management-danger"
        type="button"
        aria-label={`Remove review by ${review.reviewerName} for ${productName}`}
        onClick={() => { dialog.current?.showModal(); cancel.current?.focus(); }}
        disabled={state.removed}
      >Remove review</button>
      <dialog
        ref={dialog}
        className="admin-review-dialog"
        aria-labelledby={heading}
        aria-describedby={context}
        onCancel={(event) => { if (pending) event.preventDefault(); }}
      >
        <h2 id={heading}>Remove review</h2>
        <p id={context}>Review by <strong>{review.reviewerName}</strong> for <strong>{productName}</strong></p>
        <blockquote>{review.comment}</blockquote>
        <form className="admin-review-removal-form" action={submit} aria-busy={pending}>
          <label className="management-field">
            Moderation reason
            <textarea name="reason" rows={4} maxLength={maxModerationReasonLength} required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain which platform rule this review violates." />
          </label>
          {state.error && <p className="management-feedback management-error" role="alert">{state.error}</p>}
          <div className="management-actions">
            <button ref={cancel} className="management-secondary" type="button" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
            <button className="management-danger" type="submit" disabled={pending}>{pending ? "Removing…" : "Confirm removal"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
