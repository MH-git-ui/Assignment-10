import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ProductSearchFields } from "../../components/product-search";
import { fetchCatalogCategories } from "../../lib/catalog-api";
import { exploreHref, readCatalogQuery } from "./catalog";
import type { SearchParams } from "./catalog";
import { CatalogFilters } from "./catalog-filters";
import { CatalogLoading, CatalogResults } from "./catalog-results";
import "./catalog.css";

export const metadata: Metadata = { title: "Explore products" };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = readCatalogQuery(await searchParams);
  const categories = await fetchCatalogCategories();
  const key = exploreHref(query);

  return (
    <section className="catalog frame" aria-labelledby="catalog-heading">
      <Link className="browse-link" href="/recommendations">Get AI recommendations</Link>
      <Form action="/explore" key={key} aria-label="Search and filter products">
        <div className="catalog-heading">
          <h1 id="catalog-heading">Explore products</h1>
          <div className="search-form" role="search" aria-label="Product search">
            <ProductSearchFields initialQuery={query.q} />
          </div>
        </div>
        {query.pageSize && <input type="hidden" name="pageSize" value={query.pageSize} />}
        <div className="catalog-layout">
          <CatalogFilters query={query} categories={categories} />
          <section className="catalog-results" aria-label="Product results">
            <Suspense fallback={<CatalogLoading sort={query.sort} />}>
              <CatalogResults query={query} />
            </Suspense>
          </section>
        </div>
      </Form>
    </section>
  );
}
