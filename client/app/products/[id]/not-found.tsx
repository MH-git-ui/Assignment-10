import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import "./product-details.css";

export default function ProductNotFound() {
  return (
    <section className="product-message frame" aria-labelledby="product-heading">
      <h1 id="product-heading">Product not found</h1>
      <p>This product is unavailable. Explore the catalog to find another one.</p>
      <Link className="product-back" href="/explore"><ArrowLeft size={17} aria-hidden="true" /> Back to Explore</Link>
    </section>
  );
}
