import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { adminOrdersPath } from "../../../lib/admin-orders";
import { adminPaymentsHref, adminPaymentsPath, fetchAdminPayment, fetchAdminPayments, paymentFilters } from "../../../lib/admin-payments";
import type { AdminPaymentFilters, PaymentKey, PaymentStatus } from "../../../lib/admin-payments";
import { loginHref } from "../../../lib/auth-return";
import { createPriceFormatter } from "../../../lib/catalog-price";
import "../product-management/product-management.css";
import "./admin-payments.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const statuses = {
  pending: { label: "Pending", tone: "pending" },
  paid: { label: "Paid", tone: "approved" },
  failed: { label: "Failed", tone: "rejected" },
  cancelled: { label: "Cancelled", tone: "archived" },
};
const stages = {
  reserved: "Reserved",
  creating: "Creating checkout",
  open: "Awaiting payment",
  processing: "Processing",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
};

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { label, tone } = statuses[status];
  return <span className={`management-status status-${tone}`}>{label}</span>;
}

function PaymentDate({ date, includeTime = false }: { date: string; includeTime?: boolean }) {
  const value = new Date(date);
  return <time dateTime={date}>{includeTime ? `${dateTimeFormat.format(value)} UTC` : dateFormat.format(value)}</time>;
}

function PaymentsError({ status, href, payment }: { status: number; href: string; payment?: PaymentKey }) {
  if (status === 401) redirect(loginHref(adminPaymentsHref(undefined, payment)));
  if (status === 403) redirect("/unauthorized");
  if (status === 404 && payment) notFound();
  return <section className="management-panel"><p role="alert">{payment ? "Payment details are temporarily unavailable." : "Payment management is temporarily unavailable."}</p><a className="management-link" href={href}>Try again</a></section>;
}

type AdminPaymentsProps = { cookie: string | null; filters: AdminPaymentFilters };

export async function AdminPayments({ cookie, filters }: AdminPaymentsProps) {
  const result = await fetchAdminPayments(filters, cookie);
  if (!result.ok) return <PaymentsError status={result.status} href={adminPaymentsHref(filters)} />;
  const { payments, pagination: { page, total, totalPages } } = result.data;

  return (
    <div className="management-list">
      <div className="management-toolbar">
        <Form key={filters.q} action={adminPaymentsPath} className="management-search" role="search">
          {filters.status !== "all" && <input type="hidden" name="status" value={filters.status} />}
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="admin-payment-search">Search by transaction ID</label>
          <input id="admin-payment-search" type="search" name="q" maxLength={255} defaultValue={filters.q} placeholder="Transaction ID" />
          <button className="management-primary" type="submit">Search</button>
        </Form>
        <span className="management-count">{total} payment {total === 1 ? "attempt" : "attempts"}</span>
      </div>
      <nav className="management-tabs" aria-label="Filter payment status">
        {paymentFilters.map(({ value, label }) => <Link key={value} aria-current={filters.status === value ? "page" : undefined} href={adminPaymentsHref({ ...filters, status: value, page: 1 })}>{label}</Link>)}
      </nav>
      {payments.length > 0 ? (
        <div className="management-table-wrap" role="region" aria-label="Payment attempts" tabIndex={0}>
          <table className="management-table admin-payment-table" aria-label="Matching payments">
            <thead><tr><th scope="col">Transaction ID</th><th scope="col">Order ID</th><th scope="col">Buyer</th><th scope="col">Gateway</th><th scope="col">Amount</th><th scope="col">Payment status</th><th scope="col">Validation date</th><th scope="col">Details</th></tr></thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={`${payment.orderId}/${payment.attemptId}`}>
                  <td className="admin-payment-reference" data-label="Transaction ID">{payment.transactionId ? <code>{payment.transactionId}</code> : <span className="management-count">—</span>}</td>
                  <td className="admin-payment-order" data-label="Order ID"><Link href={`${adminOrdersPath}/${payment.orderId}`} className="management-link"><code>{payment.orderId}</code></Link></td>
                  <td className="admin-payment-buyer" data-label="Buyer"><strong>{payment.buyer.name}</strong><small>{payment.buyer.email}</small></td>
                  <td data-label="Gateway">Stripe</td>
                  <td className="admin-payment-amount" data-label="Amount">{createPriceFormatter(payment.currency)(payment.amountInMinorUnits)}<small>{payment.currency}</small></td>
                  <td data-label="Payment status"><PaymentStatusBadge status={payment.paymentStatus} /></td>
                  <td data-label="Validation date">{payment.validatedAt ? <PaymentDate date={payment.validatedAt} /> : "—"}</td>
                  <td className="management-action-cell"><Link className="management-link management-review-link" href={adminPaymentsHref(filters, payment)} aria-label={`View validation for ${payment.transactionId ?? payment.attemptId}`}>View validation <ArrowUpRight size={15} aria-hidden="true" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className="management-panel">
          <p>{total ? "No payments on this page." : filters.status !== "all" || filters.q ? "No payments match these filters." : "No payment attempts yet."}</p>
          {total > 0 && <Link className="management-link" href={adminPaymentsHref({ ...filters, page: 1 })}>Go to first page</Link>}
          {!total && (filters.status !== "all" || filters.q) && <Link className="management-link" href={adminPaymentsPath}>Clear filters</Link>}
        </section>
      )}
      {payments.length > 0 && totalPages > 1 && (
        <nav className="management-pagination" aria-label="Payment pages">
          {page > 1 && <Link href={adminPaymentsHref({ ...filters, page: page - 1 })}>Previous</Link>}
          <span aria-current="page">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={adminPaymentsHref({ ...filters, page: page + 1 })}>Next</Link>}
        </nav>
      )}
    </div>
  );
}

export async function AdminPaymentDetails({ cookie, filters, paymentKey }: AdminPaymentsProps & { paymentKey: PaymentKey }) {
  const result = await fetchAdminPayment(paymentKey, cookie);
  if (!result.ok) return <PaymentsError status={result.status} payment={paymentKey} href={adminPaymentsHref(filters, paymentKey)} />;

  const { payment } = result.data;
  const amount = createPriceFormatter(payment.currency)(payment.amountInMinorUnits);
  const orderTotal = createPriceFormatter(payment.orderCurrency)(payment.orderAmountInMinorUnits);

  return (
    <div className="management-list admin-payment-detail">
      <Link className="management-link" href={adminPaymentsHref(filters)}><ArrowLeft size={17} aria-hidden="true" /> Back to payments</Link>
      <div className="admin-payment-detail-grid">
        <section className="management-panel" aria-labelledby="payment-summary-heading">
          <div className="management-heading"><h2 id="payment-summary-heading">Payment attempt</h2><PaymentStatusBadge status={payment.paymentStatus} /></div>
          <dl className="management-details-list">
            <div><dt>Transaction ID</dt><dd>{payment.transactionId ? <code>{payment.transactionId}</code> : "—"}</dd></div>
            <div><dt>Order ID</dt><dd><Link className="management-link" href={`${adminOrdersPath}/${payment.orderId}`}><code>{payment.orderId}</code> <ArrowUpRight size={14} aria-hidden="true" /></Link></dd></div>
            <div><dt>Buyer</dt><dd>{payment.buyer.name}</dd></div>
            <div><dt>Buyer email</dt><dd>{payment.buyer.email}</dd></div>
            <div><dt>Attempt amount</dt><dd>{amount} {payment.currency}</dd></div>
            <div><dt>Order total</dt><dd>{orderTotal} {payment.orderCurrency}</dd></div>
            <div><dt>Attempt ID</dt><dd><code>{payment.attemptId}</code></dd></div>
            <div><dt>Attempt</dt><dd>{payment.current ? "Current" : "Earlier"}</dd></div>
            <div><dt>Started</dt><dd><PaymentDate date={payment.startedAt} includeTime /></dd></div>
          </dl>
        </section>
        <section className="management-panel" aria-labelledby="gateway-validation-heading">
          <h2 id="gateway-validation-heading">Gateway validation</h2>
          <dl className="management-details-list">
            <div><dt>Gateway</dt><dd>Stripe</dd></div>
            <div><dt>Checkout stage</dt><dd>{stages[payment.state]}</dd></div>
            <div><dt>Validation date</dt><dd>{payment.validatedAt ? <PaymentDate date={payment.validatedAt} includeTime /> : payment.paymentStatus === "pending" ? "Awaiting validation" : "Unavailable"}</dd></div>
            {payment.paymentIntentId && <div><dt>Payment intent ID</dt><dd><code>{payment.paymentIntentId}</code></dd></div>}
            {payment.sessionId && <div><dt>Checkout session ID</dt><dd><code>{payment.sessionId}</code></dd></div>}
            {payment.failureReason && <div><dt>Outcome</dt><dd>{payment.failureReason}</dd></div>}
          </dl>
        </section>
      </div>
    </div>
  );
}
