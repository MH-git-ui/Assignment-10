import { BadgeCheck, MessageSquareText } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductImage } from "../../../components/product-image";
import { ReviewRating } from "../../../components/review-rating";
import { loginHref } from "../../../lib/auth-return";
import { readSellerReviews, sellerReviewsHref, sellerReviewsPath } from "../../../lib/seller-reports";
import type { SellerReviewFilters } from "../../../lib/seller-reports";
import "./reviews.css";
import "./seller-reviews.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export async function SellerReviews({ cookie, filters, page }: { cookie: string | null; filters: SellerReviewFilters; page: number }) {
  const href = sellerReviewsHref(filters, page);
  const result = await readSellerReviews(cookie, filters, page);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(href));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel"><p role="alert">Seller reviews are temporarily unavailable.</p><a className="review-link" href={href}>Try again</a></section>;
  }

  const { reviews, products, total, hasNext } = result.data;
  const filtered = Boolean(filters.product || filters.rating);
  const unavailableProduct = filters.product && !products.some(({ productId }) => productId === filters.product);
  return <div className="reviews-stack">
    <Form key={sellerReviewsHref(filters, 1)} className="review-form seller-review-filters" action={sellerReviewsPath} aria-label="Filter reviews">
      <label>Product
        <select name="product" defaultValue={filters.product}>
          <option value="">All products</option>
          {unavailableProduct && <option value={filters.product} disabled>Unavailable product</option>}
          {products.map(({ productId, name, status }) => <option key={productId} value={productId}>{name}{status === "archived" ? " (Archived)" : ""}</option>)}
        </select>
      </label>
      <label>Rating
        <select name="rating" defaultValue={filters.rating}>
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}
        </select>
      </label>
      <div className="seller-review-filter-actions">
        <button className="review-primary" type="submit">Apply filters</button>
        {filtered && <Link className="review-link" href={sellerReviewsPath}>Clear filters</Link>}
      </div>
    </Form>
    {reviews.length > 0 ? <>
      <p className="seller-review-count">{total} verified {total === 1 ? "review" : "reviews"}</p>
      <div className="review-list">
        {reviews.map(({ productId, name, thumbnailUrl, status, review }) => <article className="review-card product-review-card seller-review-card" key={review.id}>
          <header className="review-product">
            <div className="review-thumbnail"><ProductImage src={thumbnailUrl} alt="" /></div>
            <div>
              <h2><Link className="review-product-name" href={`/dashboard/seller/products/${productId}`}>{name}</Link></h2>
              {status === "archived" && <span className="seller-review-status">Archived product</span>}
            </div>
          </header>
          <div className="review-meta"><ReviewRating rating={review.rating} /><time dateTime={review.createdAt}>{dateFormat.format(new Date(review.createdAt))}</time></div>
          <div className="review-author"><strong>{review.reviewerName}</strong><span><BadgeCheck size={16} aria-hidden="true" /> Verified purchase</span></div>
          <p className="review-comment">{review.comment}</p>
        </article>)}
      </div>
      {(page > 1 || hasNext) && <nav className="review-pagination" aria-label="Seller review pages">
        {page > 1 && <Link className="review-link" href={sellerReviewsHref(filters, page - 1)}>Previous</Link>}
        <span>Page {page}</span>
        {hasNext && <Link className="review-link" href={sellerReviewsHref(filters, page + 1)}>Next</Link>}
      </nav>}
    </> : <section className="dashboard-panel review-empty">
      <MessageSquareText size={34} strokeWidth={1.6} aria-hidden="true" />
      <h2>{page > 1 ? "No reviews on this page" : filtered ? "No reviews match these filters" : "No reviews yet"}</h2>
      {page > 1 ? <Link className="review-link" href={sellerReviewsHref(filters, 1)}>Return to the first page</Link> : !filtered && <p>Verified customer reviews for your products will appear here.</p>}
    </section>}
  </div>;
}
