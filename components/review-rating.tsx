import { Star } from "lucide-react";

export function ReviewRating({ rating }: { rating: number }) {
  return <span className="review-rating" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((value) => <Star key={value} size={16} fill={value <= rating ? "currentColor" : "none"} aria-hidden="true" />)}
  </span>;
}
