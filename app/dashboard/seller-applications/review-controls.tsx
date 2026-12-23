"use client";

import { useActionState, useState } from "react";
import { decideSellerApplication } from "./actions";

export function ReviewControls({ applicantId, applicationId }: { applicantId: string; applicationId: string }) {
  const action = decideSellerApplication.bind(null, applicantId, applicationId);
  const [state, submit, pending] = useActionState(action, {});
  const [reason, setReason] = useState("");

  return (
    <form className="seller-review-form" action={submit} aria-busy={pending}>
      <label className="seller-field">
        <span className="seller-label">Rejection reason <small>(required to reject)</small></span>
        <textarea name="reason" rows={2} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain how the application can be improved." />
      </label>
      {state.error && <p className="seller-error" role="alert">{state.error}</p>}
      <div className="seller-review-actions">
        <button className="seller-primary" type="submit" name="decision" value="approved" disabled={pending}>{pending ? "Saving…" : "Approve"}</button>
        <button className="seller-reject" type="submit" name="decision" value="rejected" disabled={pending}>{pending ? "Saving…" : "Reject"}</button>
      </div>
    </form>
  );
}
