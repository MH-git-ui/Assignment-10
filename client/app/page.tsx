import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroArt } from "../components/hero-art";
import { ProductSearch } from "../components/product-search";
import { Suspense } from "react";
import { HomeCatalogSections, HomeMarketplaceGuide } from "./home-sections";

export default function Home() {
  return (
    <>
      <section className="home-hero frame" aria-labelledby="home-heading">
        <div className="hero-copy">
          <p className="hero-label">Digital assets by independent creators</p>
          <h1 id="home-heading">Good design <em>starts here.</em></h1>
          <p className="hero-description">
            Find website templates, UI kits, and graphics for your next project.
          </p>
          <ProductSearch />
          <Link className="browse-link" href="/explore">
            Explore all products <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link className="browse-link" href="/recommendations">Get AI recommendations <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <HeroArt />
      </section>
      <Suspense fallback={<p className="home-empty frame" role="status">Loading marketplace highlights…</p>}>
        <HomeCatalogSections />
      </Suspense>
      <HomeMarketplaceGuide />
    </>
  );
}
