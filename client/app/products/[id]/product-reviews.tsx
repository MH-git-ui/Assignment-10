import { BadgeCheck } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { ReviewRating } from "../../../components/review-rating";
import { myReviewsPath, readBuyerReview, readProductReviews } from "../../../lib/product-reviews";
import "../../dashboard/reviews/reviews.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export async function ProductReviews({ productId, page, catalogSearch }: { productId: string; page: number; catalogSearch: string }) {
  const cookie = (await headers()).get("cookie");
  const [result, buyer] = await Promise.all([readProductReviews(productId, page), readBuyerReview(cookie, productId)]);
  const editorHref = `${myReviewsPath}/${productId}`;

  function pageHref(nextPage: number) {
    const search = new URLSearchParams(catalogSearch);
    if (nextPage > 1) search.set("reviewsPage", String(nextPage));
    return `/products/${productId}${search.size ? `?${search}` : ""}#product-reviews`;
  }

  return <section className="product-review-section reviews-stack" id="product-reviews" aria-labelledby="product-reviews-heading">
    <header className="product-reviews-header">
      <div>
        <h2 id="product-reviews-heading">Customer reviews</h2>
        {result && result.total > 0 && <p>{result.total} verified {result.total === 1 ? "review" : "reviews"}</p>}
      </div>
      {buyer.ok && (buyer.data.eligible || buyer.data.review) && <Link className="review-primary" href={editorHref}>{buyer.data.review ? "Edit your review" : "Write a review"}</Link>}
    </header>
    {!result ? <p role="status">Reviews are temporarily unavailable.</p> : result.reviews.length ? <div className="review-list">
      {result.reviews.map((review) => <article className="review-card product-review-card" key={review.id}>
        <div className="review-meta"><ReviewRating rating={review.rating} /><time dateTime={review.createdAt}>{dateFormat.format(new Date(review.createdAt))}</time></div>
        <div className="review-author"><strong>{review.reviewerName}</strong><span><BadgeCheck size={16} aria-hidden="true" /> Verified purchase</span></div>
        <p className="review-comment">{review.comment}</p>
      </article>)}
    </div> : <p>{page === 1 ? "No verified reviews yet." : "No reviews on this page."}</p>}
    {result && (page > 1 || result.hasNext) && <nav className="review-pagination" aria-label="Customer review pages">
      {page > 1 && <Link className="review-link" href={pageHref(page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {result.hasNext && <Link className="review-link" href={pageHref(page + 1)}>Next</Link>}
    </nav>}
  </section>;
}
