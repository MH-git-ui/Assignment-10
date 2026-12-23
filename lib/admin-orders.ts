import { authCookies } from "./auth-server";
import type { CheckoutOrder, CheckoutTotals } from "./buyer-checkout";
import { serverApiUrl } from "./server-api";

export const adminOrdersPath = "/dashboard/admin/orders";
export const orderFilters = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

type OrderStatus = Exclude<(typeof orderFilters)[number]["value"], "all">;
export type AdminOrderFilters = { status: OrderStatus | "all"; q: string; page: number };
type OrderBase = Pick<CheckoutOrder, "id" | "currency" | "createdAt"> & {
  buyer: { name: string; email: string };
  status: OrderStatus;
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
};
type AdminOrderRow = OrderBase & { products: string[]; productCount: number; totalInMinorUnits: number };
type OrderItem = Pick<CheckoutOrder["items"][number], "productId" | "name" | "quantity" | "priceInMinorUnits" | "discountInMinorUnits" | "totalInMinorUnits"> & {
  seller: { displayName: string };
};
export type AdminOrder = OrderBase & {
  buyer: OrderBase["buyer"] & { id: string };
  items: OrderItem[];
  totals: CheckoutTotals;
  source: CheckoutOrder["source"];
  updatedAt: string;
  fulfilledAt?: string;
  payment?: { gateway: "stripe"; state: string; verifiedAt?: string };
};

type AdminOrderPage = { orders: AdminOrderRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
type AdminOrdersResult<T> = { ok: true; data: T } | { ok: false; status: number };

export function readAdminOrderFilters(status?: string, q?: string, page?: string): AdminOrderFilters {
  return {
    status: orderFilters.find(({ value }) => value === status)?.value ?? "all",
    q: typeof q === "string" ? q.trim().slice(0, 254) : "",
    page: typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

function ordersQuery({ status, q, page }: AdminOrderFilters) {
  const search = new URLSearchParams();
  if (status !== "all") search.set("status", status);
  if (q) search.set("q", q);
  if (page > 1) search.set("page", String(page));
  return search.size > 0 ? `?${search}` : "";
}

export function adminOrdersHref(filters: AdminOrderFilters, id?: string) {
  return `${adminOrdersPath}${id ? `/${id}` : ""}${ordersQuery(filters)}`;
}

async function adminOrdersRequest<T>(path: string, cookieHeader: string | null): Promise<AdminOrdersResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401 };

  try {
    const response = await fetch(serverApiUrl(path), { headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(7_000) });
    return response.ok ? { ok: true, data: await response.json() } : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: 503 };
  }
}

export function fetchAdminOrders(filters: AdminOrderFilters, cookie: string | null) {
  return adminOrdersRequest<AdminOrderPage>(`/api/admin/orders${ordersQuery(filters)}`, cookie);
}

export function fetchAdminOrder(id: string, cookie: string | null) {
  return adminOrdersRequest<{ order: AdminOrder }>(`/api/admin/orders/${encodeURIComponent(id)}`, cookie);
}
