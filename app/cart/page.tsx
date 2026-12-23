import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginHref } from "../../lib/auth-return";
import { readCart } from "../../lib/buyer-checkout";
import { CheckoutItems, EmptyCart, OrderSummary } from "../checkout/checkout-summary";
import { RegistrationNotice } from "../profile/registration-notice";
import "../checkout/checkout.css";

export const metadata: Metadata = { title: "Shopping cart" };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [request, { welcome }] = await Promise.all([headers(), searchParams]);
  const result = await readCart(request.get("cookie"));
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref("/cart"));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="checkout-page frame"><h1>Shopping cart</h1><div className="checkout-panel"><p role="alert">{result.error}</p><a className="checkout-secondary" href="/cart">Try again</a></div></section>;
  }

  const { items, totals, currency, quote } = result.data;
  return (
    <section className="checkout-page frame" aria-labelledby="cart-heading">
      <Link className="checkout-back" href="/explore"><ArrowLeft size={17} aria-hidden="true" /> Continue shopping</Link>
      {welcome === "1" && <RegistrationNotice />}
      <header className="checkout-heading"><h1 id="cart-heading">Shopping cart</h1><p>{items.length} {items.length === 1 ? "digital product" : "digital products"}</p></header>
      {items.length === 0 ? <EmptyCart /> : <div className="checkout-layout">
        <section className="checkout-panel" aria-label="Cart products"><CheckoutItems items={items} currency={currency} removable /></section>
        <OrderSummary totals={totals} currency={currency}>
          {quote ? <Link className="checkout-primary" href="/checkout">Proceed to checkout <ArrowRight size={18} aria-hidden="true" /></Link> : <p className="checkout-feedback checkout-error">Remove any unavailable products before checking out.</p>}
        </OrderSummary>
      </div>}
    </section>
  );
}
