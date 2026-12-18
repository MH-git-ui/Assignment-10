import type { NextRequest } from "next/server";
import { authCookies } from "../../../../lib/auth-server";
import { serverApiUrl } from "../../../../lib/server-api";

const forwardedHeaders = ["accept", "content-type", "origin", "sec-fetch-site", "sec-fetch-mode", "sec-fetch-dest", "user-agent"];
const upstreamHeaders = ["content-type", "location", "retry-after"];

async function forwardAuth(request: NextRequest) {
  try {
    const url = serverApiUrl("/api/auth");
    url.pathname = request.nextUrl.pathname;
    url.search = request.nextUrl.search;

    const headers = new Headers();
    for (const name of forwardedHeaders) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const cookie = authCookies(request.headers.get("cookie"));
    if (cookie) headers.set("cookie", cookie);

    const options = {
      method: request.method,
      headers,
      body: request.method === "POST" ? request.body : undefined,
      duplex: "half",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    } as const;
    const upstream = await fetch(url, options);
    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    for (const name of upstreamHeaders) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    for (const value of upstream.headers.getSetCookie()) responseHeaders.append("set-cookie", value);

    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ message: "Authentication is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export { forwardAuth as GET, forwardAuth as POST };
