"use server";

import type { CatalogProduct } from "../../lib/catalog-api";
import { serverApiUrl } from "../../lib/server-api";

type RecommendationState = { error?: string; products?: CatalogProduct[]; currency?: string };

export async function recommendProducts(_previous: RecommendationState, form: FormData): Promise<RecommendationState> {
  const value = form.get("query");
  const query = typeof value === "string" ? value.trim() : "";
  if (!query || query.length > 500) return { error: "Describe what you need in up to 500 characters." };

  try {
    const response = await fetch(serverApiUrl("/api/recommendations"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const data = await response.json();
    if (!response.ok && typeof data.error === "string") return { error: data.error };
    if (response.ok && Array.isArray(data.products) && typeof data.currency === "string") return data;
  } catch {
    return { error: "AI recommendations are temporarily unavailable. Try again in a moment." };
  }
  return { error: "AI recommendations are temporarily unavailable. Try again in a moment." };
}
