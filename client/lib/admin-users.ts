import { authCookies } from "./auth-server";
import type { Role } from "./roles";
import { serverApiUrl } from "./server-api";

export type AccountStatus = "active" | "blocked";
export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  accountStatus: AccountStatus;
  createdAt: string | null;
  revision: number;
};

export type UserDetails = ManagedUser & {
  emailVerified: boolean;
  updatedAt: string | null;
  sellerStoreName: string;
  sellerStoreApproved: boolean;
};
type UserList = { users: ManagedUser[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } };
type UserManagementResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; code?: string };
export type UserChangeState = { error?: string; notice?: string };
export type UserFilters = { q: string; page: number };

export const adminUsersPath = "/dashboard/admin/users";
const usersApiPath = "/api/admin/users";

export function readUserFilters(q?: string, page?: string): UserFilters {
  return {
    q: typeof q === "string" ? q.trim().slice(0, 120) : "",
    page: typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

export function adminUsersHref(filters: UserFilters, id?: string) {
  const search = new URLSearchParams();
  if (filters.q) search.set("q", filters.q);
  if (filters.page > 1) search.set("page", String(filters.page));
  return `${adminUsersPath}${id ? `/${id}` : ""}${search.size ? `?${search}` : ""}`;
}

async function usersRequest<T>(path: string, cookieHeader: string | null, mutation?: {
  origin: string | null;
  body: { status: AccountStatus; revision: number } | { role: Role; revision: number; storeName?: string };
}): Promise<UserManagementResult<T>> {
  const cookie = authCookies(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Log in to continue." };
  const headers = new Headers({ cookie });
  if (mutation) {
    headers.set("content-type", "application/json");
    if (mutation.origin) headers.set("origin", mutation.origin);
  }
  const unavailable = "User management is temporarily unavailable.";

  try {
    const response = await fetch(serverApiUrl(path), {
      headers,
      method: mutation ? "PATCH" : "GET",
      body: mutation ? JSON.stringify(mutation.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const data = await response.json();
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: response.status < 500 && typeof data.error === "string" ? data.error : unavailable,
        code: typeof data.code === "string" ? data.code : undefined,
      };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 503, error: unavailable };
  }
}

export function fetchUsers(filters: UserFilters, cookie: string | null) {
  const search = new URLSearchParams({ q: filters.q, page: String(filters.page) });
  return usersRequest<UserList>(`${usersApiPath}?${search}`, cookie);
}

export function fetchUser(id: string, cookie: string | null) {
  return usersRequest<{ user: UserDetails }>(`${usersApiPath}/${encodeURIComponent(id)}`, cookie);
}

export function requestAccountStatus(id: string, status: AccountStatus, revision: number, cookie: string | null, origin: string | null) {
  return usersRequest<{ user: ManagedUser }>(`${usersApiPath}/${encodeURIComponent(id)}/status`, cookie, { origin, body: { status, revision } });
}

export function requestAccountRole(id: string, role: Role, revision: number, storeName: string | undefined, cookie: string | null, origin: string | null) {
  return usersRequest<{ user: ManagedUser; ownAccount: boolean }>(`${usersApiPath}/${encodeURIComponent(id)}/role`, cookie, { origin, body: { role, revision, storeName } });
}
