import { ArrowLeft, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchProduct } from "../../../lib/catalog-api";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { storeHref } from "../../../lib/seller-profile";
import { categoryLabel, exploreHref, readCatalogQuery } from "../../explore/catalog";
import type { SearchParams } from "../../explore/catalog";
import { ProductGallery } from "./product-gallery";
import { ProductReviews } from "./product-reviews";
import { readReviewPage } from "../../../lib/product-reviews";
import { PurchaseActions } from "../../checkout/purchase-actions";
import { RegistrationNotice } from "../../profile/registration-notice";
import "./product-details.css";

type ProductPageProps = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const sizeFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

function formatFileSize(bytes: number) {
  if (!Number.isSafeInteger(bytes) || bytes < 0) return "Unavailable";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const unit = bytes ? Math.min(Math.floor(Math.log10(bytes) / 3), units.length - 1) : 0;
  return `${sizeFormat.format(bytes / 1000 ** unit)} ${units[unit]}`;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const result = await fetchProduct((await params).id);
  if (result.status === "missing") return { title: "Product not found" };
  if (result.status === "unavailable") return { title: "Product unavailable" };
  return { title: result.product.name, description: result.product.shortDescription };
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const backHref = exploreHref(readCatalogQuery(search));
  const result = await fetchProduct(id);

  if (result.status === "missing") notFound();
  if (result.status === "unavailable") {
    return (
      <section className="product-message frame" aria-labelledby="product-heading">
        <h1 id="product-heading">We couldn’t load this product</h1>
        <p>Try again in a moment.</p>
        <div className="product-message-links">
          <a className="product-back" href={`/products/${id}${backHref.slice("/explore".length)}`}>Try again</a>
          <Link className="product-back" href={backHref}>Back to Explore</Link>
        </div>
      </section>
    );
  }

  const { product } = result;
  const formatPrice = createPriceFormatter();
  const discounted = product.effectivePriceInMinorUnits < product.priceInMinorUnits;
  const updatedAt = product.updatedAt ? new Date(product.updatedAt) : null;
  const sellerHref = /^[a-f\d]{24}$/i.test(product.seller.id) ? storeHref(product.seller.id) : undefined;

  return (
    <article className="product-detail frame" aria-labelledby="product-heading">
      {search.welcome === "1" && <RegistrationNotice />}
      <Link className="product-back" href={backHref}><ArrowLeft size={17} aria-hidden="true" /> Back to Explore</Link>
      <div className="product-layout">
        <div className="product-sidebar">
          <header className="product-overview">
            <Link className="product-category" href={exploreHref({ category: product.category })}>{product.categoryName ?? categoryLabel(product.category)}</Link>
            <h1 id="product-heading">{product.name}</h1>
            <div className="product-byline">
              <span>by {sellerHref
                ? <Link className="product-store-link" href={sellerHref}>{product.seller.displayName}</Link>
                : <strong>{product.seller.displayName}</strong>}</span>
              <span className="product-rating">
                <Star size={17} aria-hidden="true" fill={product.ratingCount ? "currentColor" : "none"} />
                {product.ratingCount ? `${product.averageRating.toFixed(1)} / 5 (${product.ratingCount} ${product.ratingCount === 1 ? "rating" : "ratings"})` : "No ratings yet"}
              </span>
            </div>
            {product.shortDescription && product.shortDescription !== product.description && <p className="product-summary">{product.shortDescription}</p>}
            <p className="product-detail-price">
              <strong>{product.effectivePriceInMinorUnits === 0 ? "Free" : formatPrice(product.effectivePriceInMinorUnits)}</strong>
              {discounted && <del aria-label={`Original price ${formatPrice(product.priceInMinorUnits)}`}>{formatPrice(product.priceInMinorUnits)}</del>}
            </p>
          </header>
          <PurchaseActions id={product.id} />
          <section className="product-specs" aria-labelledby="file-details-heading">
            <h2 id="file-details-heading">File details</h2>
            <dl>
              <div><dt>File type</dt><dd>{product.fileType.toUpperCase()}</dd></div>
              <div><dt>File size</dt><dd>{formatFileSize(product.fileSizeBytes)}</dd></div>
              {product.software.length > 0 && <div><dt>Software</dt><dd>{product.software.join(", ")}</dd></div>}
              {updatedAt && Number.isFinite(updatedAt.getTime()) && (
                <div><dt>Last updated</dt><dd><time dateTime={updatedAt.toISOString()}>{dateFormat.format(updatedAt)}</time></dd></div>
              )}
            </dl>
          </section>
        </div>
        <ProductGallery key={product.id} name={product.name} thumbnail={product.thumbnailUrl} previews={product.previewImageUrls} />
        <section className="product-description" aria-labelledby="description-heading">
          <h2 id="description-heading">About this product</h2>
          <p>{product.description}</p>
          {product.tags.length > 0 && (
            <ul className="product-tags" aria-label="Product tags">
              {[...new Set(product.tags)].map((tag) => <li key={tag}><Link href={exploreHref({ q: tag })}>{tag}</Link></li>)}
            </ul>
          )}
        </section>
      </div>
      <ProductReviews productId={product.id} page={readReviewPage(search.reviewsPage)} catalogSearch={backHref.slice("/explore".length)} />
    </article>
  );
}
