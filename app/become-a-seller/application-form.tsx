"use client";

import { useActionState, useState } from "react";
import type { SellerApplication } from "../../lib/seller-applications";
import { submitSellerApplication } from "./actions";

export function SellerApplicationForm({ previous }: { previous?: SellerApplication }) {
  const [state, submit, pending] = useActionState(submitSellerApplication, {});
  const [storeName, setStoreName] = useState(previous?.storeName ?? "");
  const [description, setDescription] = useState(previous?.description ?? "");
  const [portfolioUrl, setPortfolioUrl] = useState(previous?.portfolioUrl ?? "");

  return (
    <form className="seller-form" action={submit} aria-busy={pending}>
      <label className="seller-field">
        Store name
        <input name="storeName" required minLength={2} maxLength={80} value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Your store name" />
      </label>
      <label className="seller-field">
        Store description
        <textarea name="description" required minLength={20} maxLength={1000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the digital products you plan to sell." />
        <small>{description.length}/1000 characters</small>
      </label>
      <label className="seller-field">
        <span className="seller-label">Portfolio URL <small>(optional)</small></span>
        <input name="portfolioUrl" type="url" maxLength={2048} value={portfolioUrl} onChange={(event) => setPortfolioUrl(event.target.value)} placeholder="https://example.com/portfolio" />
      </label>
      {state.error && <p className="seller-error" role="alert">{state.error}</p>}
      <button className="seller-primary" type="submit" disabled={pending}>{pending ? "Submitting…" : previous ? "Submit revised application" : "Submit application"}</button>
    </form>
  );
}
