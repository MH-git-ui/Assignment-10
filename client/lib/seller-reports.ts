import { authCookies } from "./auth-server";
import { dashboardHref } from "./roles";
import { serverApiUrl } from "./server-api";

export type SellerReport = "sales" | "earnings";
export type ReportAmounts = { grossInMinorUnits: number; commissionInMinorUnits: number; netInMinorUnits: number };
type Sale = ReportAmounts & { orderId: string; productId: string; productName: string; quantity: number; paidAt: string; currency: string };
type Earnings = ReportAmounts & { currency: string; unitsSold: number };
type History = Earnings & { month: string };
type ReportPage = { page: number; hasNext: boolean; commissionPercent: number };
type ReportResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export function sellerReportHref(report: SellerReport, page: number) {
  return dashboardHref("seller", report) + (page > 1 ? `?page=${page}` : "");
}

async function readSellerReport<T>(report: SellerReport, page: number, cookieHeader: string | null): Promise<ReportResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in required." };
  const unavailable = { ok: false, status: 503, error: "Seller reports are temporarily unavailable." } as const;
  try {
    const response = await fetch(serverApiUrl(`/api/seller/${report}?page=${page}`), {
      headers: { cookie }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8_000),
    });
    if (response.status >= 500) return unavailable;
    const data = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: typeof data.error === "string" ? data.error : unavailable.error };
    return { ok: true, data };
  } catch {
    return unavailable;
  }
}

export function readSellerSales(cookie: string | null, page: number) {
  return readSellerReport<ReportPage & { sales: Sale[] }>("sales", page, cookie);
}

export function readSellerEarnings(cookie: string | null, page: number) {
  return readSellerReport<ReportPage & { totals: Earnings[]; history: History[] }>("earnings", page, cookie);
}
