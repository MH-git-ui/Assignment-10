import Form from "next/form";
import { Search } from "lucide-react";

export const SEARCH_QUERY_LIMIT = 120;

export function ProductSearch({ initialQuery = "" }: { initialQuery?: string }) {
  return (
    <Form action="/explore" role="search" aria-label="Product search" className="search-form">
      <Search size={20} strokeWidth={1.8} aria-hidden="true" className="search-icon" />
      <label className="sr-only" htmlFor="product-search">Search products</label>
      <input
        id="product-search"
        name="q"
        type="search"
        maxLength={SEARCH_QUERY_LIMIT}
        defaultValue={initialQuery}
        placeholder="Search products"
        autoComplete="off"
      />
      <button type="submit">Search</button>
    </Form>
  );
}
