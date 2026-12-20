import { ArrowLeft, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { loginHref } from "../../lib/auth-return";
import { cancelPayment, readCheckoutOrder, verifyPayment } from "../../lib/buyer-checkout";
import { CheckoutItems, OrderSummary } from "../checkout/checkout-summary";
import "../checkout/checkout.css";
import "./payment.css";

type StatusPage = "success" | "failed" | "cancelled";
type Search = { order?: string; session_id?: string; attempt?: string };
const objectId = /^[a-f\d]{24}$/i;
const sessionPattern = /^cs_[a-z\d_]{1,250}$/i;
const attemptPattern = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export async function PaymentResultPage({ page, searchParams }: { page: StatusPage; searchParams: Promise<Search> }) {
  const [request, { order, session_id: sessionId, attempt }] = await Promise.all([headers(), searchParams]);
  if (typeof order !== "string" || !objectId.test(order) ||
    (sessionId !== undefined && (typeof sessionId !== "string" || !sessionPattern.test(sessionId))) ||
    (attempt !== undefined && (typeof attempt !== "string" || !attemptPattern.test(attempt))) ||
    (sessionId && (page !== "success" || attempt)) || (attempt && page !== "cancelled")) notFound();
  const destination = `/payment/${page}?order=${order}${sessionId ? `&session_id=${sessionId}` : ""}${attempt ? `&attempt=${attempt}` : ""}`;
  const cookie = request.get("cookie");
  let result = await readCheckoutOrder(cookie, order);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(destination));
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 404) notFound();
    return <section className="checkout-page frame"><h1>Payment status</h1><div className="checkout-panel"><p role="alert">{result.error}</p><a className="checkout-secondary" href={destination}>Try again</a></div></section>;
  }

  // The returned order/session identifiers are only used to ask Express to
  // verify Stripe's state. A redirect alone never proves payment.
  const verification = sessionId ? await verifyPayment(cookie, order, sessionId) : attempt ? await cancelPayment(cookie, null, order, attempt) : null;
  if (verification && !verification.ok) {
    if (verification.status === 401) redirect(loginHref(destination));
    if (verification.status === 403) redirect("/unauthorized");
    return <section className="checkout-page frame">
      <header className="checkout-heading"><h1>Payment verification</h1><p>Order {order}</p></header>
      <section className="checkout-panel"><p role="alert" className="checkout-error">{verification.error}</p><div className="payment-links"><a className="checkout-primary" href={destination}>Check again</a><Link className="checkout-secondary" href={`/checkout?order=${order}`}>Return to order</Link></div></section>
    </section>;
  }
  if (verification) result = await readCheckoutOrder(cookie, order);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(destination));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="checkout-page frame"><h1>Payment status</h1><div className="checkout-panel"><p role="alert">{result.error}</p><a className="checkout-secondary" href={destination}>Try again</a></div></section>;
  }
  const saved = result.data.order;
  const paid = saved.paymentStatus === "paid";
  const failed = saved.paymentStatus === "failed";
  const cancelled = saved.paymentStatus === "cancelled";
  const pending = !paid && !failed && !cancelled;
  const title = paid ? "Payment successful" : failed ? "Payment failed" : cancelled ? "Payment cancelled" : "Payment pending";
  const description = paid ? "Your payment has been verified by Stripe." : failed ? "Stripe could not complete your payment. You can try again." : cancelled ? "Your checkout session was cancelled. You can return to your order and pay again." : "Your payment has not been confirmed yet. Check the status again shortly.";
  const Icon = paid ? CheckCircle2 : pending ? Clock3 : XCircle;
  return (
    <section className="checkout-page frame" aria-labelledby="payment-heading">
      <Link className="checkout-back" href={paid ? "/explore" : `/checkout?order=${saved.id}`}><ArrowLeft size={17} aria-hidden="true" /> {paid ? "Continue shopping" : "Back to order"}</Link>
      <header className="payment-heading">
        <span className={`payment-icon ${paid ? "payment-paid" : pending ? "payment-pending" : "payment-incomplete"}`}><Icon size={30} strokeWidth={1.8} aria-hidden="true" /></span>
        <div><h1 id="payment-heading">{title}</h1><p>{description}</p></div>
      </header>
      <div className="checkout-layout">
        <section className="checkout-panel payment-details">
          <h2>Order details</h2>
          <dl>
            <div><dt>Order ID</dt><dd>{saved.id}</dd></div>
            <div><dt>Payment status</dt><dd className="payment-status-value">{saved.paymentStatus}</dd></div>
            {saved.paymentGateway && <div><dt>Gateway</dt><dd>Stripe</dd></div>}
            {saved.transactionId && <div><dt>Transaction reference</dt><dd>{saved.transactionId}</dd></div>}
            {saved.paymentVerifiedAt && <div><dt>Verified</dt><dd>{dateFormat.format(new Date(saved.paymentVerifiedAt))} UTC</dd></div>}
          </dl>
          <CheckoutItems items={saved.items.map((item) => ({ ...item, unavailableReason: null }))} currency={saved.currency} />
        </section>
        <OrderSummary totals={saved.totals} currency={saved.currency}>
          {paid ? <Link className="checkout-primary" href={`/dashboard/buyer/purchases/${saved.id}`}>View order and downloads</Link> : pending ? <a className="checkout-primary" href={destination}>Check payment status</a> : <Link className="checkout-primary" href={`/checkout?order=${saved.id}`}>Return to checkout</Link>}
          {!paid && <Link className="checkout-secondary" href="/cart">Return to cart</Link>}
        </OrderSummary>
      </div>
    </section>
  );
}
