"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";

export function publicImageUrl(src?: string) {
  const url = typeof src === "string" ? src.trim() : undefined;
  return url && (/^https?:\/\//i.test(url) || /^\/(?![\\/])/.test(url)) ? url : undefined;
}

export function ProductImage({ src, alt, loading = "lazy" }: { src?: string; alt: string; loading?: "lazy" | "eager" }) {
  const [failed, setFailed] = useState<string>();
  const url = publicImageUrl(src);

  return url && failed !== url ? (
    <img src={url} alt={alt} loading={loading} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(url)} />
  ) : (
    <ImageOff size={25} role={alt ? "img" : undefined} aria-label={alt ? "Preview unavailable" : undefined} aria-hidden={!alt} strokeWidth={1.6} />
  );
}
