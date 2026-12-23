import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export type ApplicationStatus = "pending" | "approved" | "rejected";
export type StatusFilter = ApplicationStatus | "all";

export type SellerApplication = {
  id: string;
  storeName: string;
  description: string;
  portfolioUrl?: string;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  source?: "admin";
};

export type AdminApplication = {
  applicant: { id: string; name: string; email: string; role: string; accountStatus: string };
  application: SellerApplication;
};

export type ApplicationList = {
  applications: AdminApplication[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
};

type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };
export type ApplicationActionState = { error?: string };

export async function sellerRequest<T>(path: string, cookieHeader: string | null, mutation?: { body: unknown; origin: string | null }): Promise<ApiResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, message: "Log in to continue." };

  const headers = new Headers({ cookie });
  if (mutation) {
    headers.set("content-type", "application/json");
    if (mutation.origin) headers.set("origin", mutation.origin);
  }

  try {
    const response = await fetch(serverApiUrl(path), {
      method: mutation ? "POST" : "GET",
      body: mutation ? JSON.stringify(mutation.body) : undefined,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const data = await response.json();
    if (!response.ok) {
      return { ok: false, status: response.status, message: response.status < 500 && typeof data.error === "string" ? data.error : "Seller applications are temporarily unavailable." };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 503, message: "Seller applications are temporarily unavailable." };
  }
}
