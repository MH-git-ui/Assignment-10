import { serverApiUrl } from "./server-api";
import { isRole } from "./roles";
import type { Role } from "./roles";

export function authCookies(header: string | null) {
  return header?.split(";").map((part) => part.trim())
    .filter((part) => /^(?:__Secure-|__Host-)?pixelmart\./.test(part)).join("; ") ?? "";
}

export async function googleSignInEnabled() {
  try {
    const response = await fetch(serverApiUrl("/api/auth/settings"), { cache: "no-store", signal: AbortSignal.timeout(3_000) });
    return response.ok && (await response.json()).googleEnabled === true;
  } catch {
    return false;
  }
}

export type Account = { id: string; name: string; email: string; image?: string | null; role: Role };
export type SessionResult =
  | { status: "signed-in"; user: Account }
  | { status: "guest" }
  | { status: "forbidden"; blocked: boolean }
  | { status: "unavailable" };

export async function getAccount(header: string | null, role?: Role): Promise<SessionResult> {
  const cookie = authCookies(header);
  if (!cookie) return { status: "guest" };

  try {
    const response = await fetch(serverApiUrl(`/api/dashboard/${role ?? "session"}`), {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(7_000),
    });
    if (response.status === 401) return { status: "guest" };
    if (response.status === 403) {
      const result = await response.json();
      return { status: "forbidden", blocked: result.code === "ACCOUNT_BLOCKED" };
    }
    if (!response.ok) return { status: "unavailable" };

    const session: { user?: Account } = await response.json();
    if (!session.user || !isRole(session.user.role)) return { status: "unavailable" };
    if (role && session.user.role !== role) return { status: "forbidden", blocked: false };
    return { status: "signed-in", user: session.user };
  } catch {
    return { status: "unavailable" };
  }
}
