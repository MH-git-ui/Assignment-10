import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export type CheckoutItem = {
  productId: string;
  name: string;
  thumbnailUrl?: string;
} & ({
  unavailableReason: string;
} | {
  unavailableReason: null;
  seller: { id: string; displayName: string };
  quantity: 1;
  priceInMinorUnits: number;
  discountInMinorUnits: number;
  totalInMinorUnits: number;
});
export type CheckoutTotals = { subtotalInMinorUnits: number; discountInMinorUnits: number; totalInMinorUnits: number };
export type CheckoutQuote = { items: CheckoutItem[]; totals: CheckoutTotals | null; currency: string; quote: string | null };
export type CheckoutOrder = {
  id: string;
  items: Omit<Extract<CheckoutItem, { unavailableReason: null }>, "unavailableReason">[];
  totals: CheckoutTotals;
  currency: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  source: "cart" | "buy-now";
};
type Result<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

async function buyerRequest<T>(path: string, cookieHeader: string | null, options?: { method: "POST" | "DELETE"; origin: string | null; body?: unknown }): Promise<Result<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const headers = new Headers({ cookie });
  if (options?.origin) headers.set("origin", options.origin);
  if (options?.body !== undefined) headers.set("content-type", "application/json");
  try {
    const response = await fetch(serverApiUrl(`/api/buyer${path}`), {
      method: options?.method ?? "GET", headers,
      body: options?.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store", signal: AbortSignal.timeout(8_000),
    });
    const data = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: response.status < 500 && typeof data.error === "string" ? data.error : "Checkout is temporarily unavailable." };
    return { ok: true, data };
  } catch {
    return { ok: false, status: 503, error: "Checkout is temporarily unavailable." };
  }
}

export function readCart(cookie: string | null) {
  return buyerRequest<CheckoutQuote>("/cart", cookie);
}

export function readCheckout(cookie: string | null, productId?: string) {
  return buyerRequest<CheckoutQuote>(`/checkout${productId ? `?product=${encodeURIComponent(productId)}` : ""}`, cookie);
}

export function readCheckoutOrder(cookie: string | null, id: string) {
  return buyerRequest<{ order: CheckoutOrder }>(`/checkout/orders/${encodeURIComponent(id)}`, cookie);
}

export function addToCart(cookie: string | null, origin: string | null, id: string) {
  return buyerRequest<{ added: boolean }>("/cart/items", cookie, { method: "POST", origin, body: { productId: id } });
}

export function removeFromCart(cookie: string | null, origin: string | null, id: string) {
  return buyerRequest<{ removed: boolean }>(`/cart/items/${encodeURIComponent(id)}`, cookie, { method: "DELETE", origin });
}

export function createCheckoutOrder(cookie: string | null, origin: string | null, quote: string, productId?: string) {
  return buyerRequest<{ order: CheckoutOrder }>("/checkout", cookie, { method: "POST", origin, body: { quote, product: productId } });
}
