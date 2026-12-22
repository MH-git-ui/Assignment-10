import Form from "next/form";
import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export const SEARCH_QUERY_LIMIT = 120;

export function ProductSearchFields({ initialQuery = "" }: { initialQuery?: string }) {
  return (
    <>
      <Search size={20} strokeWidth={1.8} aria-hidden="true" className="search-icon" />
      <label className="sr-only" htmlFor="product-search">Search products</label>
      <Input
        unstyled
        id="product-search"
        name="q"
        type="search"
        maxLength={SEARCH_QUERY_LIMIT}
        defaultValue={initialQuery}
        placeholder="Search products or categories"
        autoComplete="off"
      />
      <Button unstyled type="submit">Search</Button>
    </>
  );
}

export function ProductSearch() {
  return (
    <Form action="/explore" role="search" aria-label="Product search" className="search-form">
      <ProductSearchFields />
    </Form>
  );
}
