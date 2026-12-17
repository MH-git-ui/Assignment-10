import type { Metadata } from "next";
import { ProductSearch, SEARCH_QUERY_LIMIT } from "../../components/product-search";

export const metadata: Metadata = { title: "Explore products" };

type ExplorePageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, SEARCH_QUERY_LIMIT) ?? "";

  return (
    <section className="catalog frame" aria-labelledby="catalog-heading">
      <h1 id="catalog-heading">Explore products</h1>
      <ProductSearch key={query} initialQuery={query} />
      <p className="catalog-status">The product catalog is coming soon.</p>
    </section>
  );
}
