"use client";

import { useState } from "react";
import { ProductImage, publicImageUrl } from "../../../components/product-image";

export function ProductGallery({ name, thumbnail, previews }: { name: string; thumbnail?: string; previews: string[] }) {
  const images = [...new Set([thumbnail, ...previews].flatMap((src) => {
    const url = publicImageUrl(src);
    return url ? [url] : [];
  }))];
  const [selected, setSelected] = useState(0);

  return (
    <section className="product-gallery" aria-label="Product previews">
      <div className="product-stage">
        <ProductImage src={images[selected]} alt={images.length > 1 ? `${name}, preview ${selected + 1}` : `Preview of ${name}`} loading="eager" />
      </div>
      {images.length > 1 && (
        <ul className="product-thumbnails" aria-label="Choose a product preview">
          {images.map((src, index) => (
            <li key={src}>
              <button type="button" aria-label={`Show preview ${index + 1} of ${images.length}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
                <ProductImage src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
