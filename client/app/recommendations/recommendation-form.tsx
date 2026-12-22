"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPriceFormatter } from "../../lib/catalog-price";
import { ProductCard } from "../explore/product-card";
import { recommendProducts } from "./actions";

export function RecommendationForm() {
  const [state, action, pending] = useActionState(recommendProducts, {});
  const [query, setQuery] = useState("");
  const formatPrice = createPriceFormatter(state.currency ?? "USD");

  return (
    <>
      <form className="recommendation-form" action={action}>
        <label htmlFor="recommendation-query">What are you looking for?</label>
        <textarea id="recommendation-query" name="query" rows={3} required maxLength={500} value={query}
          onChange={(event) => setQuery(event.target.value)} placeholder="A Figma dashboard kit for a finance app under $25" />
        <Button unstyled type="submit" disabled={pending}>
          {pending && <LoaderCircle className="recommendation-spinner" size={17} aria-hidden="true" />}
          {pending ? "Finding products…" : "Get recommendations"}
        </Button>
      </form>
      <div className="recommendation-results" aria-busy={pending}>
        {pending && <p role="status">Looking through the marketplace for matches…</p>}
        {!pending && state.error && <p role="alert">{state.error} <Link href="/explore">Browse products</Link></p>}
        {!pending && state.products && (state.products.length > 0 ? (
          <>
            <h2>Recommended products</h2>
            <p role="status">{state.products.length} {state.products.length === 1 ? "product" : "products"} found</p>
            <div className="catalog-grid">
              {state.products.map((product) => <ProductCard key={product.id} product={product} formatPrice={formatPrice} heading="h3" />)}
            </div>
          </>
        ) : <p role="status">No matching products. Try a different description or <Link href="/explore">browse the catalog</Link>.</p>)}
      </div>
    </>
  );
}
