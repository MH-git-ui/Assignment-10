import type { NextRequest } from "next/server";
import { authCookies } from "./auth-server";
import { serverApiUrl } from "./server-api";

export async function proxyProductUpload(request: NextRequest, method: "POST" | "PATCH", path: string) {
  const cookie = authCookies(request.headers.get("cookie"));
  if (!cookie) return Response.json({ error: "Sign in required." }, { status: 401 });

  const headers = new Headers({ cookie });
  for (const name of ["content-type", "origin"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(serverApiUrl(path), {
      method,
      headers,
      body: request.body,
      duplex: "half",
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]),
    } as RequestInit);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "The upload could not be completed. You can retry." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
