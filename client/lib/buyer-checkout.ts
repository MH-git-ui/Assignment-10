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
  items: (Omit<Extract<CheckoutItem, { unavailableReason: null }>, "unavailableReason"> & { fileType?: string; fileSizeBytes?: number })[];
  totals: CheckoutTotals;
  currency: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  source: "cart" | "buy-now";
  paymentActive: boolean;
  paymentAttemptId: string | null;
  paymentState: string | null;
  paymentGateway: string | null;
  transactionId: string | null;
  paymentVerifiedAt: string | null;
};
type Result<T> = { ok: true; data: T } | { ok: false; status: number; error: string; activeOrderId?: string };
export type PaymentResult = { orderId: string; paymentStatus: string; paymentState: string | null; url?: string };

export async function buyerRequest<T>(path: string, cookieHeader: string | null, options?: { method: "POST" | "PATCH" | "DELETE"; origin: string | null; body?: unknown; timeout?: number }): Promise<Result<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const headers = new Headers({ cookie });
  if (options?.origin) headers.set("origin", options.origin);
  if (options?.body !== undefined) headers.set("content-type", "application/json");
  try {
    const response = await fetch(serverApiUrl(`/api/buyer${path}`), {
      method: options?.method ?? "GET", headers,
      body: options?.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store", signal: AbortSignal.timeout(options?.timeout ?? 8_000),
    });
    const data = await response.json();
    if (!response.ok) return {
      ok: false, status: response.status,
      error: typeof data.error === "string" && (response.status < 500 || data.error === "Payment gateway is not configured.") ? data.error : "Checkout is temporarily unavailable.",
      activeOrderId: typeof data.activeOrderId === "string" && /^[a-f\d]{24}$/i.test(data.activeOrderId) ? data.activeOrderId : undefined,
    };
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

export function readPurchases(cookie: string | null, page: number) {
  return buyerRequest<{ orders: CheckoutOrder[]; page: number; hasNext: boolean }>(`/purchases?page=${page}`, cookie);
}

type BuyerOverview = {
  totals: { purchases: number; spending: { currency: string; amountInMinorUnits: number }[]; downloadable: number; reviews: number };
  recentPurchases: { orderId: string; purchasedAt: string; currency: string; amountInMinorUnits: number; names: string[]; itemCount: number }[];
  recentDownloads: { orderId: string; productId: string; name: string; downloadedAt: string }[];
};

export function readBuyerOverview(cookie: string | null) {
  return buyerRequest<BuyerOverview>("/purchases/overview", cookie);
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

export function startPayment(cookie: string | null, origin: string | null, orderId: string) {
  return buyerRequest<PaymentResult>(`/checkout/orders/${encodeURIComponent(orderId)}/pay`, cookie, { method: "POST", origin, body: {}, timeout: 35_000 });
}

export function verifyPayment(cookie: string | null, orderId: string, sessionId: string) {
  return buyerRequest<PaymentResult>(`/checkout/orders/${encodeURIComponent(orderId)}/verify`, cookie, { method: "POST", origin: null, body: { sessionId }, timeout: 25_000 });
}

export function cancelPayment(cookie: string | null, origin: string | null, orderId: string, attemptId: string) {
  return buyerRequest<PaymentResult>(`/checkout/orders/${encodeURIComponent(orderId)}/cancel`, cookie, { method: "POST", origin, body: { attemptId }, timeout: 45_000 });
}
