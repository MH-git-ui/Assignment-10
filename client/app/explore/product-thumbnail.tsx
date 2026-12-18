import { ProductImage } from "../../components/product-image";

export function ProductThumbnail({ src, name }: { src?: string; name: string }) {
  return (
    <div className="catalog-thumbnail">
      <ProductImage src={src} alt={`Preview of ${name}`} />
    </div>
  );
}
