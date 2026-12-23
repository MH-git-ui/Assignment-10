"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loginHref } from "../../lib/auth-return";
import { cancelPayment, startPayment } from "../../lib/buyer-checkout";
import type { PaymentResult } from "../../lib/buyer-checkout";

export type PaymentActionState = { error?: string; activeOrderId?: string };

function paymentDestination(result: PaymentResult) {
  const page = result.paymentStatus === "failed" ? "failed" : result.paymentStatus === "cancelled" ? "cancelled" : "success";
  return `/payment/${page}?order=${result.orderId}`;
}

export async function payOrder(id: string, _previous: PaymentActionState, _form: FormData): Promise<PaymentActionState> {
  const request = await headers();
  const result = await startPayment(request.get("cookie"), request.get("origin"), id);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(`/checkout?order=${id}`));
    if (result.status === 403) redirect("/unauthorized");
    return { error: result.error, activeOrderId: result.activeOrderId };
  }
  if (result.data.url) {
    const url = URL.parse(result.data.url);
    if (!url || url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") return { error: "Invalid checkout link. Please try again." };
    redirect(url.href);
  }
  revalidatePath("/cart");
  redirect(paymentDestination(result.data));
}

export async function cancelOrder(id: string, attemptId: string, _previous: PaymentActionState, _form: FormData): Promise<PaymentActionState> {
  const request = await headers();
  const result = await cancelPayment(request.get("cookie"), request.get("origin"), id, attemptId);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(`/checkout?order=${id}`));
    if (result.status === 403) redirect("/unauthorized");
    return { error: result.error };
  }
  revalidatePath("/cart");
  redirect(paymentDestination(result.data));
}
