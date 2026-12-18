"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";

export function ProductThumbnail({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const url = src?.trim();
  const valid = url && (/^https?:\/\//i.test(url) || /^\/(?![\\/])/.test(url));

  return (
    <div className="catalog-thumbnail">
      {valid && !failed ? (
        <img src={url} alt={`Preview of ${name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <ImageOff size={25} aria-label="Preview unavailable" role="img" strokeWidth={1.6} />
      )}
    </div>
  );
}
