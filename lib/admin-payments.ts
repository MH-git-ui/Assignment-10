import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export const adminPaymentsPath = "/dashboard/admin/payments";
const paymentsApiPath = "/api/admin/payments";
export const paymentFilters = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

type PaymentFilter = (typeof paymentFilters)[number]["value"];
export type PaymentStatus = Exclude<PaymentFilter, "all">;
export type AdminPaymentFilters = { status: PaymentFilter; q: string; page: number };
export type PaymentKey = { orderId: string; attemptId: string };

type PaymentRow = PaymentKey & {
  buyer: { name: string; email: string };
  transactionId: string | null;
  gateway: "stripe";
  paymentStatus: PaymentStatus;
  amountInMinorUnits: number;
  currency: string;
  startedAt: string;
  validatedAt: string | null;
};
type PaymentDetails = PaymentRow & {
  orderAmountInMinorUnits: number;
  orderCurrency: string;
  state: "reserved" | "creating" | "open" | "processing" | Exclude<PaymentStatus, "pending">;
  sessionId: string | null;
  paymentIntentId: string | null;
  failureReason: string | null;
  current: boolean;
};
type PaymentPage = { payments: PaymentRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
type AdminPaymentsResult<T> = { ok: true; data: T } | { ok: false; status: number };

export function readAdminPaymentFilters(status?: string, q?: string, page?: string): AdminPaymentFilters {
  return {
    status: paymentFilters.find(({ value }) => value === status)?.value ?? "all",
    q: typeof q === "string" ? q.trim().slice(0, 255) : "",
    page: typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

export function readPaymentPath(orderId: string, attemptId: string): PaymentKey | undefined {
  if (!/^[a-f\d]{24}$/i.test(orderId) || !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(attemptId)) return undefined;
  return { orderId, attemptId };
}

function paymentsQuery({ status, q, page }: AdminPaymentFilters) {
  const search = new URLSearchParams();
  if (status !== "all") search.set("status", status);
  if (q) search.set("q", q);
  if (page > 1) search.set("page", String(page));
  return search.size > 0 ? `?${search}` : "";
}

function paymentPath({ orderId, attemptId }: PaymentKey) {
  return `/${orderId}/${attemptId}`;
}

export function adminPaymentsHref(filters?: AdminPaymentFilters, payment?: PaymentKey) {
  return `${adminPaymentsPath}${payment ? paymentPath(payment) : ""}${filters ? paymentsQuery(filters) : ""}`;
}

async function adminPaymentsRequest<T>(path: string, cookieHeader: string | null): Promise<AdminPaymentsResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401 };

  try {
    const response = await fetch(serverApiUrl(path), { headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(7_000) });
    return response.ok ? { ok: true, data: await response.json() } : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: 503 };
  }
}

export function fetchAdminPayments(filters: AdminPaymentFilters, cookie: string | null) {
  return adminPaymentsRequest<PaymentPage>(`${paymentsApiPath}${paymentsQuery(filters)}`, cookie);
}

export function fetchAdminPayment(payment: PaymentKey, cookie: string | null) {
  return adminPaymentsRequest<{ payment: PaymentDetails }>(`${paymentsApiPath}${paymentPath(payment)}`, cookie);
}
