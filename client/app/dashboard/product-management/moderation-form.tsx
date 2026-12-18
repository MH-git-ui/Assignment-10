"use client";

import type { FormEvent } from "react";
import { useActionState, useState } from "react";
import type { ManagedStatus } from "../../../lib/product-management";
import { moderateProduct } from "./moderation-actions";

export function ProductModerationForm({ id, status, revision }: { id: string; status: ManagedStatus; revision: number }) {
  const action = moderateProduct.bind(null, id, status, revision);
  const [state, submit, pending] = useActionState(action, {});
  const [reason, setReason] = useState("");

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLButtonElement && submitter.value === "delete" && !window.confirm("Delete this product from marketplace listings?")) event.preventDefault();
  }

  return (
    <form className="management-moderation management-panel" action={submit} onSubmit={confirmDelete} aria-busy={pending}>
      <h2>Moderate product</h2>
      {status !== "rejected" && <label className="management-field"><span>Rejection reason <small>(required to reject)</small></span><textarea name="reason" maxLength={500} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain the changes the Seller needs to make." /></label>}
      {state.error && <p className="management-feedback management-error" role="alert">{state.error}</p>}
      {state.success && <p className="management-feedback management-success" role="status">{state.success}</p>}
      <div className="management-actions">
        {status !== "approved" && <button name="action" value="approve" type="submit" className="management-primary" disabled={pending}>Approve</button>}
        {status !== "rejected" && <button name="action" value="reject" type="submit" className="management-danger" disabled={pending}>Reject</button>}
        {status !== "archived" && <button name="action" value="archive" type="submit" className="management-secondary" disabled={pending}>Archive</button>}
        <button name="action" value="delete" type="submit" className="management-danger" disabled={pending}>Delete</button>
      </div>
      {pending && <p className="management-help" role="status">Saving decision…</p>}
    </form>
  );
}
