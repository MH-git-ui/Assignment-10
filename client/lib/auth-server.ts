import { serverApiUrl } from "./server-api";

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

type Account = { name: string; email: string; image?: string | null; role?: string };
type SessionResult = { status: "signed-in"; user: Account } | { status: "guest" } | { status: "unavailable" };

export async function getAccount(header: string | null): Promise<SessionResult> {
  const cookie = authCookies(header);
  if (!cookie) return { status: "guest" };

  try {
    const response = await fetch(serverApiUrl("/api/auth/get-session?disableRefresh=true"), {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(7_000),
    });
    if (response.status === 401) return { status: "guest" };
    if (!response.ok) return { status: "unavailable" };

    const session: { user?: Account } | null = await response.json();
    return session?.user ? { status: "signed-in", user: session.user } : { status: "guest" };
  } catch {
    return { status: "unavailable" };
  }
}
