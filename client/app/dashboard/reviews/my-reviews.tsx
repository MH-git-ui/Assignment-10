import { ArrowLeft, ArrowUpRight, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductImage } from "../../../components/product-image";
import { ReviewRating } from "../../../components/review-rating";
import { loginHref } from "../../../lib/auth-return";
import { myReviewsHref, myReviewsPath, readBuyerReview, readBuyerReviews } from "../../../lib/product-reviews";
import { ReviewForm } from "./review-form";
import "./reviews.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export async function MyReviews({ cookie, page }: { cookie: string | null; page: number }) {
  const result = await readBuyerReviews(cookie, page);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(myReviewsHref(page)));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel"><p role="alert">My Reviews is temporarily unavailable.</p><a className="review-link" href={myReviewsHref(page)}>Try again</a></section>;
  }
  const { reviews, hasNext } = result.data;
  if (!reviews.length) return <section className="dashboard-panel review-empty">
    <MessageSquareText size={34} aria-hidden="true" strokeWidth={1.6} />
    <h2>{page === 1 ? "No reviews yet" : "No reviews on this page"}</h2>
    {page === 1 && <p>Choose a completed order in My Purchases to review a product.</p>}
    <Link className="review-primary" href={page === 1 ? "/dashboard/buyer/purchases" : myReviewsPath}>{page === 1 ? "Go to My Purchases" : "Return to the first page"}</Link>
  </section>;

  return <div className="reviews-stack">
    <Link className="review-link" href="/dashboard/buyer/purchases">Find a purchase to review <ArrowUpRight size={16} aria-hidden="true" /></Link>
    <div className="review-list">
      {reviews.map(({ productId, name, thumbnailUrl, listed, review }) => (
        <article className="dashboard-panel review-card" key={productId}>
          <header className="review-product">
            <div className="review-thumbnail"><ProductImage src={thumbnailUrl} alt="" /></div>
            <div>
              <h2>{listed ? <Link className="review-product-name" href={`/products/${productId}#product-reviews`}>{name}</Link> : name}</h2>
              <div className="review-meta"><ReviewRating rating={review.rating} /><time dateTime={review.updatedAt}>{dateFormat.format(new Date(review.updatedAt))}</time></div>
            </div>
          </header>
          <p className="review-comment">{review.comment}</p>
          <Link className="review-link" href={`${myReviewsPath}/${productId}`} aria-label={`Edit review of ${name}`}>Edit review <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </article>
      ))}
    </div>
    {(page > 1 || hasNext) && <nav className="review-pagination" aria-label="My Review pages">
      {page > 1 && <Link className="review-link" href={myReviewsHref(page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {hasNext && <Link className="review-link" href={myReviewsHref(page + 1)}>Next</Link>}
    </nav>}
  </div>;
}

export async function ReviewEditor({ cookie, productId }: { cookie: string | null; productId: string }) {
  const href = `${myReviewsPath}/${productId}`;
  const result = await readBuyerReview(cookie, productId);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(href));
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 404) notFound();
    return <section className="dashboard-panel"><p role="alert">This review is temporarily unavailable.</p><a className="review-link" href={href}>Try again</a></section>;
  }
  const { product, review, eligible } = result.data;
  return <div className="reviews-stack">
    <Link className="review-link" href={myReviewsPath}><ArrowLeft size={17} aria-hidden="true" /> Back to My Reviews</Link>
    <section className="dashboard-panel review-card review-editor">
      <header className="review-product">
        <div className="review-thumbnail"><ProductImage src={product.thumbnailUrl} alt="" /></div>
        <div>
          <h2>{review ? "Edit your review" : "Write a review"}</h2>
          {product.listed ? <Link className="review-product-name" href={`/products/${product.productId}`}>{product.name}</Link> : <span>{product.name}</span>}
        </div>
      </header>
      {!eligible && <p>A verified purchase is required to post or update a review.</p>}
      {(eligible || review) && <ReviewForm productId={productId} review={review} eligible={eligible} />}
    </section>
  </div>;
}
