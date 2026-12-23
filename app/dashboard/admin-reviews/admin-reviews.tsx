import Link from "next/link";
import { redirect } from "next/navigation";
import { ReviewRating } from "../../../components/review-rating";
import { adminReviewStatuses, adminReviewsHref, adminReviewsPath, fetchAdminReviews } from "../../../lib/admin-reviews";
import type { AdminReviewFilters } from "../../../lib/admin-reviews";
import { loginHref } from "../../../lib/auth-return";
import { ReviewRemoval } from "./review-removal";
import "../product-management/product-management.css";
import "../reviews/reviews.css";
import "./admin-reviews.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function ReviewDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>;
}

export async function AdminReviews({ cookie, filters }: { cookie: string | null; filters: AdminReviewFilters }) {
  const result = await fetchAdminReviews(filters, cookie);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminReviewsHref(filters)));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="management-panel"><p role="alert">{result.error}</p><a className="management-link" href={adminReviewsHref(filters)}>Try again</a></section>;
  }

  const { reviews, pagination: { page, total, totalPages } } = result.data;
  return (
    <div className="management-list">
      <div className="management-toolbar">
        <nav className="management-tabs" aria-label="Filter review status">
          {adminReviewStatuses.map(({ value, label }) => <Link key={value} aria-current={filters.status === value ? "page" : undefined} href={adminReviewsHref({ status: value, page: 1 })}>{label}</Link>)}
        </nav>
        <span className="management-count">{total} {total === 1 ? "review" : "reviews"}</span>
      </div>
      {reviews.length > 0 ? (
        <div className="management-table-wrap" role="region" aria-label="Customer reviews" tabIndex={0}>
          <table className="management-table admin-review-table" aria-label="Customer reviews">
            <thead><tr><th scope="col">Reviewer</th><th scope="col">Product</th><th scope="col">Rating</th><th scope="col">Comment</th><th scope="col">Review date</th><th scope="col">Moderation</th></tr></thead>
            <tbody>
              {reviews.map(({ productId, productName, productStatus, productDeleted, review }) => (
                <tr key={`${productId}/${review.id}`}>
                  <td className="admin-review-author" data-label="Reviewer"><strong>{review.reviewerName}</strong></td>
                  <td className="admin-review-product" data-label="Product">
                    {productDeleted ? <strong>{productName}</strong> : <Link className="management-link" href={`/dashboard/admin/products/${productId}`}>{productName}</Link>}
                    {(productDeleted || productStatus === "archived") && <small>{productDeleted ? "Deleted product" : "Archived product"}</small>}
                  </td>
                  <td data-label="Rating"><ReviewRating rating={review.rating} /></td>
                  <td className="admin-review-comment" data-label="Comment">{review.comment}</td>
                  <td data-label="Review date"><ReviewDate date={review.createdAt} /></td>
                  <td className="management-action-cell">
                    {review.removal ? (
                      <div className="admin-review-removal">
                        <span className="management-status status-archived">Removed</span>
                        <small><ReviewDate date={review.removal.removedAt} /></small>
                        <p className="admin-review-removal-reason">{review.removal.reason}</p>
                      </div>
                    ) : <ReviewRemoval productId={productId} productName={productName} review={review} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className="management-panel">
          <p>{total ? "No reviews on this page." : filters.status === "all" ? "No customer reviews yet." : `No ${filters.status} reviews.`}</p>
          {total > 0 && <Link className="management-link" href={adminReviewsHref({ ...filters, page: 1 })}>Go to first page</Link>}
          {!total && filters.status !== "all" && <Link className="management-link" href={adminReviewsPath}>Show all reviews</Link>}
        </section>
      )}
      {reviews.length > 0 && totalPages > 1 && (
        <nav className="management-pagination" aria-label="Review pages">
          {page > 1 && <Link href={adminReviewsHref({ ...filters, page: page - 1 })}>Previous</Link>}
          <span aria-current="page">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={adminReviewsHref({ ...filters, page: page + 1 })}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
