import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecommendationForm } from "./recommendation-form";
import "../explore/catalog.css";
import "./recommendations.css";

export const metadata: Metadata = { title: "AI product recommendations" };

export default function RecommendationsPage() {
  return (
    <section className="recommendations-page frame" aria-labelledby="recommendations-heading">
      <Link className="browse-link" href="/explore"><ArrowLeft size={17} aria-hidden="true" /> Explore products</Link>
      <h1 id="recommendations-heading">AI product recommendations</h1>
      <p>Describe your project, preferred file format, or budget to find products from PixelMart.</p>
      <RecommendationForm />
    </section>
  );
}
