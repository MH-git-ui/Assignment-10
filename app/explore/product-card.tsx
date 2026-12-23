import { Star } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { CatalogProduct } from "../../lib/catalog-api";
import { categoryLabel } from "./catalog";
import type { CatalogQuery } from "./catalog";
import { ProductLinkLabel } from "./product-link-label";
import { ProductThumbnail } from "./product-thumbnail";

export function ProductCard({ product, formatPrice, query, heading: Heading = "h2", showCreator = true }: {
  product: CatalogProduct;
  formatPrice: (minorUnits: number) => string;
  query?: CatalogQuery;
  heading?: "h2" | "h3";
  showCreator?: boolean;
}) {
  const discounted = product.effectivePriceInMinorUnits < product.priceInMinorUnits;
  return (
    <Card asChild unstyled>
      <article className="catalog-card">
        <ProductThumbnail key={product.thumbnailUrl} src={product.thumbnailUrl} name={product.name} />
        <div className="catalog-card-body">
          <p className="catalog-card-type">{product.categoryName ?? categoryLabel(product.category)} <span>{product.fileType.toUpperCase()}</span></p>
          <Heading>{product.name}</Heading>
          {showCreator && <p className="catalog-creator">by {product.seller.displayName}</p>}
          <div className="catalog-card-footer">
            <p className="catalog-price">
              <strong>{product.effectivePriceInMinorUnits === 0 ? "Free" : formatPrice(product.effectivePriceInMinorUnits)}</strong>
              {discounted && <del aria-label={`Original price ${formatPrice(product.priceInMinorUnits)}`}>{formatPrice(product.priceInMinorUnits)}</del>}
            </p>
            <p className="catalog-rating" title={product.ratingCount ? `${product.ratingCount} ratings` : undefined}>
              <Star size={15} aria-hidden="true" fill={product.ratingCount ? "currentColor" : "none"} />
              {product.ratingCount ? <span aria-label={`${product.averageRating.toFixed(1)} out of 5`}>{product.averageRating.toFixed(1)}</span> : <span>No ratings</span>}
            </p>
          </div>
          <Link
            className="catalog-card-link"
            href={{ pathname: `/products/${product.id}`, query }}
            prefetch={false}
            aria-label={`View details for ${product.name}`}
          >
            <ProductLinkLabel />
          </Link>
        </div>
      </article>
    </Card>
  );
}

