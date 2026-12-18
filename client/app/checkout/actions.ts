"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loginHref } from "../../lib/auth-return";
import { addToCart, createCheckoutOrder, removeFromCart } from "../../lib/buyer-checkout";

export type CheckoutState = { error?: string; success?: string };

export async function addCartProduct(id: string, _previous: CheckoutState, _form: FormData): Promise<CheckoutState> {
  const request = await headers();
  const result = await addToCart(request.get("cookie"), request.get("origin"), id);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(`/products/${id}`));
    if (result.status === 403) redirect("/unauthorized");
    return { error: result.error };
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: "Added to your cart." };
}

export async function removeCartProduct(id: string, _previous: CheckoutState, _form: FormData): Promise<CheckoutState> {
  const request = await headers();
  const result = await removeFromCart(request.get("cookie"), request.get("origin"), id);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref("/cart"));
    if (result.status === 403) redirect("/unauthorized");
    return { error: result.error };
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return {};
}

export async function prepareCheckout(quote: string, productId: string | undefined, _previous: CheckoutState, _form: FormData): Promise<CheckoutState> {
  const request = await headers();
  const result = await createCheckoutOrder(request.get("cookie"), request.get("origin"), quote, productId);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(productId ? `/checkout?product=${productId}` : "/checkout"));
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409) revalidatePath("/checkout");
    return { error: result.error };
  }
  redirect(`/checkout?order=${result.data.order.id}`);
}
