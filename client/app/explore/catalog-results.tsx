import { ChevronLeft, ChevronRight, PackageOpen, Star } from "lucide-react";
import Link from "next/link";
import type { CatalogProduct } from "../../lib/catalog-api";
import { createPriceFormatter } from "../../lib/catalog-price";
import { categoryLabel, exploreHref, fetchCatalog } from "./catalog";
import type { CatalogQuery } from "./catalog";
import { CatalogSort } from "./catalog-sort";
import { ProductLinkLabel } from "./product-link-label";
import { ProductThumbnail } from "./product-thumbnail";

function CatalogToolbar({ status, sort }: { status: string; sort?: string }) {
  return (
    <div className="catalog-toolbar">
      <p role="status">{status}</p>
      <CatalogSort value={sort} />
    </div>
  );
}

export function CatalogLoading({ sort }: { sort?: string }) {
  return (
    <div aria-busy="true">
      <CatalogToolbar sort={sort} status="Loading products…" />
      <div className="catalog-grid" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => <div className="catalog-skeleton" key={index} />)}
      </div>
    </div>
  );
}

export function ProductCard({ product, formatPrice, query, heading: Heading = "h2", showCreator = true }: {
  product: CatalogProduct;
  formatPrice: (minorUnits: number) => string;
  query?: CatalogQuery;
  heading?: "h2" | "h3";
  showCreator?: boolean;
}) {
  const discounted = product.effectivePriceInMinorUnits < product.priceInMinorUnits;
  return (
    <article className="catalog-card">
      <ProductThumbnail key={product.thumbnailUrl} src={product.thumbnailUrl} name={product.name} />
      <div className="catalog-card-body">
        <p className="catalog-card-type">{categoryLabel(product.category)} <span>{product.fileType.toUpperCase()}</span></p>
        <Heading>{product.name}</Heading>
        {showCreator && <p className="catalog-creator">by {product.seller.displayName}</p>}
        <div className="catalog-card-footer">
          <p className="catalog-price">
            <strong>{product.effectivePriceInMinorUnits === 0 ? "Free" : formatPrice(product.effectivePriceInMinorUnits)}</strong>
            {discounted && <del aria-label={`Original price ${formatPrice(product.priceInMinorUnits)}`}>{formatPrice(product.priceInMinorUnits)}</del>}
          </p>
          <p className="catalog-rating" title={product.ratingCount ? `${product.ratingCount} ratings` : undefined}>
            <Star size={15} aria-hidden="true" fill={product.ratingCount ? "currentColor" : "none"} />
            {product.ratingCount ? <span aria-label={`${product.averageRating.toFixed(1)} out of 5`}>{product.averageRating.toFixed(1)}</span> : <span>No ratings</span>}
          </p>
        </div>
        <Link
          className="catalog-card-link"
          href={{ pathname: `/products/${product.id}`, query }}
          prefetch={false}
          aria-label={`View details for ${product.name}`}
        >
          <ProductLinkLabel />
        </Link>
      </div>
    </article>
  );
}

export async function CatalogResults({ query }: { query: CatalogQuery }) {
  const result = await fetchCatalog(query);

  if (result.status !== "ok") {
    const invalid = result.status === "invalid";
    return (
      <>
        <CatalogToolbar sort={query.sort} status={invalid ? "Check your filters" : "Products unavailable"} />
        <div className="catalog-message">
          <h2>{invalid ? "Some filters need attention" : "We couldn’t load the catalog"}</h2>
          <p>{invalid ? "Check your price range, rating, and filter values." : "Try again in a moment."}</p>
          {invalid ? (
            <Link className="catalog-reset" href="/explore">Reset search and filters</Link>
          ) : (
            <a className="catalog-reset" href={exploreHref(query)}>Try again</a>
          )}
        </div>
      </>
    );
  }

  const { products, pagination: { page, pageSize, total, totalPages } } = result.data;
  if (products.length === 0) {
    const filtered = query.q || query.category || query.fileType || query.minPrice || query.maxPrice || query.minRating;
    return (
      <>
        <CatalogToolbar sort={query.sort} status={total ? `${total} products` : "0 products"} />
        <div className="catalog-message">
          <PackageOpen size={30} strokeWidth={1.5} aria-hidden="true" />
          <h2>{total ? "No products on this page" : filtered ? "No matching products" : "No products available yet"}</h2>
          {total > 0 ? (
            <Link className="catalog-reset" href={exploreHref(query, totalPages)}>Go to the last page</Link>
          ) : filtered ? (
            <>
              <p>Try another search or clear your filters.</p>
              <Link className="catalog-reset" href="/explore">Browse all products</Link>
            </>
          ) : null}
        </div>
      </>
    );
  }

  const first = (page - 1) * pageSize + 1;
  const formatPrice = createPriceFormatter();

  return (
    <>
      <CatalogToolbar sort={query.sort} status={`Showing ${first}–${first + products.length - 1} of ${total} ${total === 1 ? "product" : "products"}`} />
      <div className="catalog-grid">
        {products.map((product) => <ProductCard key={product.id} product={product} formatPrice={formatPrice} query={query} />)}
      </div>
      {totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Product pages">
          {page > 1 && <Link href={exploreHref(query, page - 1)}><ChevronLeft size={17} aria-hidden="true" /> Previous</Link>}
          <span aria-current="page">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={exploreHref(query, page + 1)}>Next <ChevronRight size={17} aria-hidden="true" /></Link>}
        </nav>
      )}
    </>
  );
}
