import { ArrowUpRight, Download, Search, ShieldCheck, Store } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeReveal } from "../components/home-reveal";
import { ProductImage } from "../components/product-image";
import { ReviewRating } from "../components/review-rating";
import type { CatalogProduct } from "../lib/catalog-api";
import { createPriceFormatter } from "../lib/catalog-price";
import { readProductReviews } from "../lib/product-reviews";
import { fetchStore, storeHref } from "../lib/seller-profile";
import { fetchCatalog } from "./explore/catalog";
import { ProductCard } from "./explore/product-card";
import "./explore/catalog.css";
import "./home-sections.css";

function HomeSection({ id, title, href, link, children }: {
  id: string; title: string; href?: string; link?: string; children: ReactNode;
}) {
  return (
    <section className="home-section frame" aria-labelledby={id}>
      <HomeReveal>
        <div className="home-section-header">
          <h2 id={id}>{title}</h2>
          {href && link && <Link className="browse-link" href={href}>{link} <ArrowUpRight size={17} aria-hidden="true" /></Link>}
        </div>
        {children}
      </HomeReveal>
    </section>
  );
}

function HomeProducts({ products, message }: { products: CatalogProduct[]; message: string }) {
  const formatPrice = createPriceFormatter();
  if (!products.length) return <p className="home-empty">{message}</p>;
  return (
    <div className="catalog-grid home-product-grid">
      {products.map((product) => <ProductCard key={product.id} product={product} formatPrice={formatPrice} heading="h3" />)}
    </div>
  );
}

export async function HomeCatalogSections() {
  const [newest, popular, rated] = await Promise.all([
    fetchCatalog({ pageSize: "6", sort: "newest" }),
    fetchCatalog({ pageSize: "3", sort: "best-selling" }),
    fetchCatalog({ pageSize: "4", sort: "newest", minRating: "1" }),
  ]);
  const featured = newest.status === "ok" ? newest.data.products : [];
  const trending = popular.status === "ok" ? popular.data.products : [];
  const creators = [...new Set([...trending, ...featured].map((product) => product.seller.id))].slice(0, 3);
  const reviewed = rated.status === "ok" ? rated.data.products : [];
  const [stores, reviewPages] = await Promise.all([
    Promise.all(creators.map((id) => fetchStore(id, 1))),
    Promise.all(reviewed.map((product) => readProductReviews(product.id, 1))),
  ]);
  const featuredStores = stores.flatMap((store) => store.status === "ok" ? [store.data] : []);
  const reviews = reviewPages.flatMap((page, index) => {
    if (!page) return [];
    const product = reviewed[index];
    return page.reviews.map((review) => ({ ...review, product }));
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 4);

  return (
    <>
      <HomeSection id="featured-products" title="Featured products" href="/explore" link="Explore all products">
        <HomeProducts products={featured} message={newest.status === "ok" ? "New products will appear here after approval." : "Featured products are temporarily unavailable."} />
      </HomeSection>
      <HomeSection id="trending-products" title="Trending products" href="/explore?sort=best-selling" link="Browse by best selling">
        <HomeProducts products={trending} message={popular.status === "ok" ? "Approved products will appear here as the catalog grows." : "Trending products are temporarily unavailable."} />
      </HomeSection>
      <HomeSection id="featured-creators" title="Featured creators">
        {featuredStores.length ? <div className="home-creator-grid">
          {featuredStores.map(({ store, pagination }) => (
            <article className="home-creator-card" key={store.id}>
              <div className="home-creator-image">
                <ProductImage src={store.image} alt="" />
              </div>
              <div>
                <h3><Link href={storeHref(store.id)}>{store.storeName}</Link></h3>
                <p>{pagination.total} published {pagination.total === 1 ? "product" : "products"}</p>
              </div>
            </article>
          ))}
        </div> : <p className="home-empty">Creator profiles will appear as stores publish approved products.</p>}
      </HomeSection>
      <HomeSection id="why-pixelmart" title="Why choose PixelMart">
        <div className="home-value-grid">
          <article><ShieldCheck size={24} aria-hidden="true" /><h3>Secure purchases</h3><p>Checkout is handled by Stripe, and each order is verified before access is granted.</p></article>
          <article><Download size={24} aria-hidden="true" /><h3>Instant downloads</h3><p>Your files are available from My Purchases as soon as payment is verified.</p></article>
          <article><Store size={24} aria-hidden="true" /><h3>Tools for creators</h3><p>Publish assets and check sales, earnings, and buyer feedback in one dashboard.</p></article>
          <article><Search size={24} aria-hidden="true" /><h3>Clear product details</h3><p>Check the previews, file type, price, and verified reviews before you buy.</p></article>
        </div>
      </HomeSection>
      <HomeSection id="customer-reviews" title="Customer reviews">
        {reviews.length ? <div className="home-review-grid">
          {reviews.map(({ id, product, reviewerName, rating, comment }) => (
            <figure className="home-review-card" key={`${product.id}-${id}`}>
              <ReviewRating rating={rating} />
              <blockquote>{comment}</blockquote>
              <figcaption>
                <strong>{reviewerName}</strong>
                <Link href={`/products/${product.id}`}>{product.name}</Link>
              </figcaption>
            </figure>
          ))}
        </div> : <p className="home-empty">
          {rated.status !== "ok" || (reviewed.length > 0 && reviewPages.every((page) => !page))
            ? "Customer reviews are temporarily unavailable."
            : "Reviews from verified buyers will appear here once they’re posted."}
        </p>}
      </HomeSection>
    </>
  );
}

export function HomeMarketplaceGuide() {
  return (
    <>
      <HomeSection id="how-it-works" title="How it works">
        <ol className="home-steps">
          <li><h3>Find an asset</h3><p>Use the catalog filters or ask for AI recommendations.</p></li>
          <li><h3>Check the details</h3><p>Review the previews, file format, and seller before checkout.</p></li>
          <li><h3>Download your files</h3><p>Open My Purchases after payment and download whenever you need to.</p></li>
        </ol>
      </HomeSection>
      <HomeSection id="sell-with-pixelmart" title="Become a seller">
        <div className="home-seller-cta">
          <p>Have original templates, UI kits, or digital resources to share? Apply to open your own PixelMart store.</p>
          <Link className="browse-link" href="/become-a-seller">Apply to sell <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </HomeSection>
    </>
  );
}
