import { ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { fetchManagedProduct, managementHref } from "../../../lib/product-management";
import type { ManagementFilters, ManagementRole } from "../../../lib/product-management";
import { categoryLabel } from "../../explore/catalog";
import { ProductGallery } from "../../products/[id]/product-gallery";
import { ProductModerationForm } from "./moderation-form";
import { SellerProductActions } from "./seller-product-actions";
import { ManagedStatusBadge } from "./status-badge";
import "../../products/[id]/product-details.css";
import "./product-management.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round(bytes / (1024 * 1024) * 10) / 10} MB`;
}

export async function ManagedProductDetails({ role, cookie, filters, id }: { role: ManagementRole; cookie: string | null; filters: ManagementFilters; id: string }) {
  const result = await fetchManagedProduct(role, id, cookie);
  const backHref = managementHref(role, filters);
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 404) notFound();
    return <section className="management-panel"><p>{result.error}</p><a className="management-link" href={managementHref(role, filters, id)}>Try again</a> <Link className="management-link" href={backHref}>Back to products</Link></section>;
  }

  const { product } = result.data;
  const money = createPriceFormatter();

  return (
    <div className="management-details">
      <Link className="management-link" href={backHref}><ArrowLeft size={17} aria-hidden="true" /> Back to products</Link>
      <div className="management-detail-layout">
        <ProductGallery name={product.name} thumbnail={product.thumbnailUrl} previews={product.previewImageUrls} />
        <section className="management-panel management-info" aria-labelledby="managed-product-name">
          <div className="management-heading"><h2 id="managed-product-name">{product.name}</h2><ManagedStatusBadge status={product.status} /></div>
          <p>{product.shortDescription}</p>
          <dl className="management-details-list">
            <div><dt>Seller</dt><dd>{product.seller.displayName}</dd></div>
            <div><dt>Category</dt><dd>{product.categoryName ?? categoryLabel(product.category)}</dd></div>
            <div><dt>Regular price</dt><dd>{money(product.priceInMinorUnits)}</dd></div>
            {product.discountPriceInMinorUnits !== null && <div><dt>Discount price</dt><dd>{money(product.discountPriceInMinorUnits)}</dd></div>}
            <div><dt>File type</dt><dd>{product.fileType.toUpperCase()}</dd></div>
            <div><dt>File size</dt><dd>{fileSize(product.fileSizeBytes)}</dd></div>
            <div><dt>Sales</dt><dd>{product.totalSales}</dd></div>
            <div><dt>Rating</dt><dd>{product.ratingCount ? <><Star size={14} aria-hidden="true" /> {product.averageRating.toFixed(1)} ({product.ratingCount})</> : "No ratings"}</dd></div>
            <div><dt>Submitted</dt><dd>{dateFormat.format(new Date(product.createdAt))}</dd></div>
            {product.moderatedAt && <div><dt>Reviewed</dt><dd>{dateFormat.format(new Date(product.moderatedAt))}</dd></div>}
            {product.software.length > 0 && <div><dt>Software</dt><dd>{product.software.join(", ")}</dd></div>}
          </dl>
          {product.rejectionReason && <div className="management-feedback management-error"><strong>Rejection reason</strong><p>{product.rejectionReason}</p></div>}
        </section>
      </div>
      <section className="management-panel management-description" aria-label="Full product description">
        <h2>Product description</h2><p>{product.description}</p>
        {product.tags.length > 0 && <ul className="management-tags" aria-label="Product tags">{[...new Set(product.tags)].map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      </section>
      {role === "admin" && <ProductModerationForm id={product.id} status={product.status} revision={product.revision} />}
      {role === "seller" && <SellerProductActions id={product.id} status={product.status} revision={product.revision} filters={filters} editHref={managementHref(role, filters, product.id, true)} />}
    </div>
  );
}
