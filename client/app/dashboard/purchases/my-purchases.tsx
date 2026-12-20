import { ArrowLeft, ArrowUpRight, Download, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductImage } from "../../../components/product-image";
import { loginHref } from "../../../lib/auth-return";
import { readCheckoutOrder, readPurchases } from "../../../lib/buyer-checkout";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { myReviewsPath } from "../../../lib/product-reviews";
import "./purchases.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const sizeFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const purchasePath = "/dashboard/buyer/purchases";
const statusLabels: Record<string, string> = { pending: "Pending", paid: "Paid", completed: "Completed", failed: "Failed", cancelled: "Cancelled" };

function Status({ status }: { status: string }) {
  const tone = status === "paid" || status === "completed" ? "complete" : status === "failed" ? "failed" : status === "pending" ? "pending" : "neutral";
  return <span className={`purchase-status purchase-status-${tone}`}>{statusLabels[status] ?? "Unknown"}</span>;
}

export function purchasesHref(page = 1) {
  return page > 1 ? `${purchasePath}?page=${page}` : purchasePath;
}

function NoPurchases() {
  return <section className="dashboard-panel purchases-empty">
    <ShoppingBag size={34} aria-hidden="true" strokeWidth={1.6} />
    <h2>No orders yet</h2>
    <p>Your orders and downloads will appear here.</p>
    <Link className="purchase-button" href="/explore">Explore products <ArrowUpRight size={17} aria-hidden="true" /></Link>
  </section>;
}

export async function MyPurchases({ cookie, page }: { cookie: string | null; page: number }) {
  const result = await readPurchases(cookie, page);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(purchasesHref(page)));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel"><p role="alert">My Purchases is temporarily unavailable.</p><a className="purchase-link" href={purchasesHref(page)}>Try again</a></section>;
  }
  const { orders, hasNext } = result.data;
  if (!orders.length) return page === 1 ? <NoPurchases /> : <section className="dashboard-panel"><p>There are no orders on this page.</p><Link className="purchase-link" href={purchasePath}>Return to the first page</Link></section>;

  return <div className="purchases-stack">
    <div className="purchase-table-wrap" role="region" aria-label="Order history" tabIndex={0}>
      <table className="purchase-table">
        <thead><tr><th scope="col">Order ID</th><th scope="col">Purchase date</th><th scope="col">Products</th><th scope="col">Total</th><th scope="col">Payment status</th><th scope="col">Order status</th><th scope="col">Details</th></tr></thead>
        <tbody>
          {orders.map((order) => {
            const date = order.paymentVerifiedAt && order.paymentStatus === "paid" ? order.paymentVerifiedAt : order.createdAt;
            const remaining = order.items.length - 2;
            return <tr key={order.id}>
              <td data-label="Order ID" className="purchase-order-id">{order.id}</td>
              <td data-label="Purchase date"><time dateTime={date}>{dateFormat.format(new Date(date))}</time></td>
              <td data-label="Products"><span>{order.items.slice(0, 2).map((item) => item.name).join(", ")}</span>{remaining > 0 && <span className="purchase-more"> +{remaining} more</span>}</td>
              <td data-label="Total" className="purchase-price">{createPriceFormatter(order.currency)(order.totals.totalInMinorUnits)}</td>
              <td data-label="Payment status"><Status status={order.paymentStatus} /></td>
              <td data-label="Order status"><Status status={order.status} /></td>
              <td className="purchase-order-action"><Link className="purchase-link" href={`${purchasePath}/${order.id}`} aria-label={`View order ${order.id}`}>View order <ArrowUpRight size={15} aria-hidden="true" /></Link></td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
    {(page > 1 || hasNext) && <nav className="purchase-pagination" aria-label="Purchase pages">
      {page > 1 && <Link className="purchase-link" href={purchasesHref(page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {hasNext && <Link className="purchase-link" href={purchasesHref(page + 1)}>Next</Link>}
    </nav>}
  </div>;
}

function fileLabel(fileType: string | undefined, size: number | undefined) {
  if (!fileType) return null;
  if (size === undefined || !Number.isSafeInteger(size) || size < 0) return fileType.toUpperCase();
  const unit = size < 1024 ? "B" : size < 1024 ** 2 ? "KB" : "MB";
  const divisor = unit === "MB" ? 1024 ** 2 : unit === "KB" ? 1024 : 1;
  return `${fileType.toUpperCase()} · ${sizeFormat.format(size / divisor)} ${unit}`;
}

export async function PurchaseDetails({ cookie, id }: { cookie: string | null; id: string }) {
  const href = `${purchasePath}/${id}`;
  const result = await readCheckoutOrder(cookie, id);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(href));
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 404) notFound();
    return <section className="dashboard-panel"><p role="alert">This order is temporarily unavailable.</p><a className="purchase-link" href={href}>Try again</a></section>;
  }
  const { order } = result.data;
  const canDownload = order.paymentStatus === "paid" && order.status === "completed";
  const money = createPriceFormatter(order.currency);
  return <div className="purchases-stack">
    <Link className="purchase-link" href={purchasePath}><ArrowLeft size={17} aria-hidden="true" /> Back to My Purchases</Link>
    <div className="purchase-detail-layout">
      <section className="dashboard-panel purchase-items" aria-labelledby="purchase-items-heading">
        <h2 id="purchase-items-heading">Products</h2>
        {!canDownload && <p>Downloads unlock after payment is verified.</p>}
        <ul>
          {order.items.map((item) => (
            <li className="purchase-item" key={item.productId}>
              <div className="purchase-thumbnail"><ProductImage src={item.thumbnailUrl} alt="" /></div>
              <div className="purchase-item-info"><strong>{item.name}</strong><span>{item.seller.displayName}</span><span>{fileLabel(item.fileType, item.fileSizeBytes)}</span></div>
              <div className="purchase-item-action"><strong>{money(item.totalInMinorUnits)}</strong>
                {canDownload && <>
                  <a className="purchase-button" href={`/api/buyer/purchases/${id}/items/${item.productId}/download`} aria-label={`Download ${item.name}`} referrerPolicy="no-referrer"><Download size={17} aria-hidden="true" /> Download</a>
                  <Link className="purchase-link" href={`${myReviewsPath}/${item.productId}`} aria-label={`Review ${item.name}`}>Review product</Link>
                </>}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <aside className="dashboard-panel purchase-receipt" aria-labelledby="purchase-receipt-heading">
        <h2 id="purchase-receipt-heading">Order summary</h2>
        <dl>
          <div><dt>Order ID</dt><dd>{order.id}</dd></div>
          <div><dt>Order date</dt><dd><time dateTime={order.createdAt}>{dateFormat.format(new Date(order.createdAt))}</time></dd></div>
          <div><dt>Order status</dt><dd><Status status={order.status} /></dd></div>
          <div><dt>Payment status</dt><dd><Status status={order.paymentStatus} /></dd></div>
          {order.paymentGateway && <div><dt>Gateway</dt><dd>Stripe</dd></div>}
          {order.transactionId && <div><dt>Transaction reference</dt><dd>{order.transactionId}</dd></div>}
          {order.paymentVerifiedAt && <div><dt>Payment verified</dt><dd><time dateTime={order.paymentVerifiedAt}>{dateTimeFormat.format(new Date(order.paymentVerifiedAt))} UTC</time></dd></div>}
          <div className="purchase-receipt-divider"><dt>Subtotal</dt><dd>{money(order.totals.subtotalInMinorUnits)}</dd></div>
          <div><dt>Discount</dt><dd>{money(order.totals.discountInMinorUnits)}</dd></div>
          <div><dt>Total</dt><dd>{money(order.totals.totalInMinorUnits)} {order.currency}</dd></div>
        </dl>
        {!canDownload && order.paymentStatus !== "paid" && <Link className="purchase-button" href={`/checkout?order=${order.id}`}>Return to checkout</Link>}
      </aside>
    </div>
  </div>;
}
