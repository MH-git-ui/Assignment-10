import { ArrowLeft, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { loginHref } from "../../lib/auth-return";
import { readCheckout, readCheckoutOrder } from "../../lib/buyer-checkout";
import { createPriceFormatter } from "../../lib/catalog-price";
import { RegistrationNotice } from "../profile/registration-notice";
import { CheckoutItems, EmptyCart, OrderSummary } from "./checkout-summary";
import { PrepareOrder } from "./cart-controls";
import { CancelOrder, PayOrder } from "../payment/payment-controls";
import "./checkout.css";

export const metadata: Metadata = { title: "Checkout" };
const objectId = /^[a-f\d]{24}$/i;

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string; order?: string; welcome?: string }> }) {
  const [request, { product, order, welcome }] = await Promise.all([headers(), searchParams]);
  if ((product !== undefined && (typeof product !== "string" || !objectId.test(product))) || (order !== undefined && (typeof order !== "string" || !objectId.test(order))) || (product && order)) notFound();
  const destination = product ? `/checkout?product=${product}` : order ? `/checkout?order=${order}` : "/checkout";
  const cookie = request.get("cookie");

  if (order) {
    const result = await readCheckoutOrder(cookie, order);
    if (!result.ok) {
      if (result.status === 401) redirect(loginHref(destination));
      if (result.status === 403) redirect("/unauthorized");
      if (result.status === 404) notFound();
      return <section className="checkout-page frame"><h1>Checkout</h1><div className="checkout-panel"><p role="alert">{result.error}</p><a className="checkout-secondary" href={destination}>Try again</a></div></section>;
    }
    const saved = result.data.order;
    if (saved.paymentStatus === "paid") redirect(`/payment/success?order=${saved.id}`);
    const total = createPriceFormatter(saved.currency)(saved.totals.totalInMinorUnits);
    return (
      <section className="checkout-page frame" aria-labelledby="checkout-heading">
        <Link className="checkout-back" href="/cart"><ArrowLeft size={17} aria-hidden="true" /> Back to cart</Link>
        {welcome === "1" && <RegistrationNotice />}
        <header className="checkout-heading"><h1 id="checkout-heading">Order prepared</h1><p>Order <span className="checkout-order-id">{saved.id}</span></p></header>
        <div className="checkout-layout">
          <section className="checkout-panel">
            <div className="checkout-order-status"><CheckCircle2 size={23} aria-hidden="true" /><div><h2>Order summary saved</h2><p>Payment status: {saved.paymentStatus}. Your order will be completed after payment verification.</p></div></div>
            <CheckoutItems items={saved.items.map((item) => ({ ...item, unavailableReason: null }))} currency={saved.currency} />
          </section>
          <OrderSummary totals={saved.totals} currency={saved.currency}>
            {saved.paymentState === "processing" ? <Link className="checkout-primary" href={`/payment/success?order=${saved.id}`}>Check payment status</Link> : <PayOrder id={saved.id} total={total} active={saved.paymentActive} />}
            {saved.paymentActive && saved.paymentAttemptId && saved.paymentState !== "processing" && <CancelOrder id={saved.id} attemptId={saved.paymentAttemptId} />}
            <p className="checkout-help">Secure payment is handled by Stripe Checkout.</p>
            <Link className="checkout-secondary" href="/cart">Return to cart</Link>
          </OrderSummary>
        </div>
      </section>
    );
  }

  const result = await readCheckout(cookie, product);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(destination));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="checkout-page frame"><h1>Checkout</h1><div className="checkout-panel"><p role="alert">{result.error}</p><a className="checkout-secondary" href={destination}>Try again</a></div></section>;
  }
  const { items, totals, currency, quote } = result.data;
  return (
    <section className="checkout-page frame" aria-labelledby="checkout-heading">
      <Link className="checkout-back" href={product ? `/products/${product}` : "/cart"}><ArrowLeft size={17} aria-hidden="true" /> {product ? "Back to product" : "Back to cart"}</Link>
      {welcome === "1" && <RegistrationNotice />}
      <header className="checkout-heading"><h1 id="checkout-heading">Checkout</h1><p>Review your products and the final amount before payment.</p></header>
      {items.length === 0 ? <EmptyCart /> : <div className="checkout-layout">
        <section className="checkout-panel" aria-label="Order products"><CheckoutItems items={items} currency={currency} /></section>
        <OrderSummary totals={totals} currency={currency}>
          {quote ? <PrepareOrder quote={quote} productId={product} /> : <p className="checkout-feedback checkout-error" role="alert">Some products cannot be purchased. {product ? "Return to Explore to find other products." : "Return to your cart to remove them."}</p>}
          <p className="checkout-help">Your order will remain pending until payment is verified.</p>
        </OrderSummary>
      </div>}
    </section>
  );
}
