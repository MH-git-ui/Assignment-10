import type { NextRequest } from "next/server";
import { authCookies } from "../../../../../../../../lib/auth-server";
import { loginHref } from "../../../../../../../../lib/auth-return";
import { serverApiUrl } from "../../../../../../../../lib/server-api";

const objectId = /^[a-f\d]{24}$/i;
const responseHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" };

function downloadError(message: string, status: number) {
  return new Response(message, { status, headers: { ...responseHeaders, "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ orderId: string; productId: string }> }) {
  const { orderId, productId } = await params;
  if (!objectId.test(orderId) || !objectId.test(productId)) return downloadError("Download not found.", 404);
  const signIn = () => Response.redirect(new URL(loginHref(`/dashboard/buyer/purchases/${orderId}`), request.url), 303);
  const cookie = authCookies(request.headers.get("cookie"));
  if (!cookie) return signIn();
  const headOnly = request.method === "HEAD";

  try {
    const upstream = await fetch(serverApiUrl(`/api/buyer/purchases/${orderId}/items/${productId}/download`), {
      method: headOnly ? "HEAD" : "GET", headers: { cookie }, cache: "no-store", redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]),
    });
    if (upstream.status === 401) return signIn();
    if (upstream.status === 403) return downloadError("This download is not available to your account. Check the order and payment status.", 403);
    if (upstream.status === 404) return downloadError("The purchased file is unavailable.", 404);
    const attachment = upstream.headers.get("Content-Disposition");
    if (!upstream.ok || (!headOnly && !upstream.body) || !attachment?.startsWith("attachment;")) return downloadError("Downloads are temporarily unavailable. Try again from My Purchases.", 503);

    const headers = new Headers({ ...responseHeaders, "Content-Disposition": attachment, "Content-Type": "application/octet-stream" });
    const size = upstream.headers.get("Content-Length");
    if (size && !upstream.headers.has("Content-Encoding")) headers.set("Content-Length", size);
    return new Response(upstream.body, { headers });
  } catch {
    return downloadError("Downloads are temporarily unavailable. Try again from My Purchases.", 503);
  }
}

export const HEAD = GET;
