"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useActionState } from "react";
import type { ManagedStatus, ManagementFilters } from "../../../lib/product-management";
import { manageSellerProduct } from "./seller-management-actions";

export function SellerProductActions({ id, status, revision, filters, editHref }: { id: string; status: ManagedStatus; revision: number; filters: ManagementFilters; editHref: string }) {
  const action = manageSellerProduct.bind(null, id, status, revision, filters);
  const [state, submit, pending] = useActionState(action, {});

  function confirmAction(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (!(submitter instanceof HTMLButtonElement)) return;
    const message = submitter.value === "delete"
      ? "Delete this product from My Products and the marketplace? This action cannot be undone."
      : "Archive this product and hide it from the marketplace?";
    if (!window.confirm(message)) event.preventDefault();
  }

  return (
    <form className="management-moderation management-panel" action={submit} onSubmit={confirmAction} aria-busy={pending}>
      <h2>Manage product</h2>
      <p>Edited products require Admin approval. Archived products are hidden from the marketplace.</p>
      {state.error && <p className="management-feedback management-error" role="alert">{state.error}</p>}
      {state.success && <p className="management-feedback management-success" role="status">{state.success}</p>}
      <div className="management-actions">
        <Link className="management-primary" href={editHref}>Edit product</Link>
        {status !== "archived" && <button name="action" value="archive" type="submit" className="management-secondary" disabled={pending}>Archive</button>}
        <button name="action" value="delete" type="submit" className="management-danger" disabled={pending}>Delete</button>
      </div>
      {pending && <p className="management-help" role="status">Saving changes…</p>}
    </form>
  );
}
