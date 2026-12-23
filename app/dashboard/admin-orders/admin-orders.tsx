import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { adminOrdersHref, adminOrdersPath, fetchAdminOrder, fetchAdminOrders, orderFilters } from "../../../lib/admin-orders";
import type { AdminOrderFilters } from "../../../lib/admin-orders";
import { loginHref } from "../../../lib/auth-return";
import { createPriceFormatter } from "../../../lib/catalog-price";
import "../product-management/product-management.css";
import "./admin-orders.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const statuses = {
  pending: { label: "Pending", tone: "pending" },
  completed: { label: "Completed", tone: "approved" },
  cancelled: { label: "Cancelled", tone: "archived" },
  paid: { label: "Paid", tone: "approved" },
  failed: { label: "Failed", tone: "rejected" },
};
const paymentStages: Record<string, string> = { reserved: "Reserved", creating: "Creating checkout", open: "Awaiting payment", processing: "Processing" };
const paymentDescriptions = { pending: "Payment pending", paid: "Paid", failed: "Payment failed", cancelled: "Payment cancelled" };

function OrderStatus({ status }: { status: keyof typeof statuses }) {
  const { label, tone } = statuses[status];
  return <span className={`management-status status-${tone}`}>{label}</span>;
}

function OrderDate({ value, includeTime = false }: { value: string; includeTime?: boolean }) {
  const date = new Date(value);
  return <time dateTime={value}>{includeTime ? `${dateTimeFormat.format(date)} UTC` : dateFormat.format(date)}</time>;
}

function OrdersError({ status, href, id }: { status: number; href: string; id?: string }) {
  if (status === 401) redirect(loginHref(id ? `${adminOrdersPath}/${id}` : adminOrdersPath));
  if (status === 403) redirect("/unauthorized");
  if (status === 404 && id) notFound();
  return <section className="management-panel"><p role="alert">{id ? "This order is temporarily unavailable." : "Order management is temporarily unavailable."}</p><a className="management-link" href={href}>Try again</a></section>;
}

type AdminOrdersProps = { cookie: string | null; filters: AdminOrderFilters };

export async function AdminOrders({ cookie, filters }: AdminOrdersProps) {
  const result = await fetchAdminOrders(filters, cookie);
  if (!result.ok) return <OrdersError status={result.status} href={adminOrdersHref(filters)} />;

  const { orders, pagination: { page, total, totalPages } } = result.data;

  return (
    <div className="management-list">
      <div className="management-toolbar">
        <Form key={filters.q} action={adminOrdersPath} className="management-search" role="search">
          {filters.status !== "all" && <input type="hidden" name="status" value={filters.status} />}
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="admin-order-search">Search by order ID or buyer email</label>
          <input id="admin-order-search" name="q" type="search" maxLength={254} defaultValue={filters.q} placeholder="Order ID or email" />
          <button className="management-primary" type="submit">Search</button>
        </Form>
        <span className="management-count">{total} {total === 1 ? "order" : "orders"}</span>
      </div>
      <nav className="management-tabs" aria-label="Filter order status">
        {orderFilters.map(({ value, label }) => <Link key={value} aria-current={filters.status === value ? "page" : undefined} href={adminOrdersHref({ ...filters, status: value, page: 1 })}>{label}</Link>)}
      </nav>
      {orders.length > 0 ? (
        <div className="management-table-wrap" role="region" aria-label="Order list" tabIndex={0}>
          <table className="management-table admin-order-table" aria-label="All matching orders">
            <thead><tr><th scope="col">Order ID</th><th scope="col">Buyer</th><th scope="col">Products</th><th scope="col">Total</th><th scope="col">Order status</th><th scope="col">Order date</th><th scope="col">Actions</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="admin-order-reference" data-label="Order ID"><code>{order.id}</code></td>
                  <td className="admin-order-buyer" data-label="Buyer"><strong>{order.buyer.name}</strong><small>{order.buyer.email}</small></td>
                  <td className="admin-order-products" data-label="Products">
                    {order.products.join(", ") || "—"}
                    {order.productCount > order.products.length && <small>+{order.productCount - order.products.length} more</small>}
                  </td>
                  <td data-label="Total" className="admin-order-total">{createPriceFormatter(order.currency)(order.totalInMinorUnits)}</td>
                  <td data-label="Order status"><OrderStatus status={order.status} /><small>{paymentDescriptions[order.paymentStatus]}</small></td>
                  <td data-label="Order date"><OrderDate value={order.createdAt} /></td>
                  <td className="management-action-cell"><Link className="management-link management-review-link" href={adminOrdersHref(filters, order.id)} aria-label={`View order ${order.id}`}>View details <ArrowUpRight size={15} aria-hidden="true" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className="management-panel">
          <p>{total ? "No orders on this page." : filters.status !== "all" || filters.q ? "No orders match these filters." : "No orders have been placed yet."}</p>
          {total > 0 && <Link className="management-link" href={adminOrdersHref({ ...filters, page: 1 })}>Go to first page</Link>}
          {!total && (filters.status !== "all" || filters.q) && <Link className="management-link" href={adminOrdersPath}>Clear filters</Link>}
        </section>
      )}
      {orders.length > 0 && totalPages > 1 && (
        <nav className="management-pagination" aria-label="Order pages">
          {page > 1 && <Link href={adminOrdersHref({ ...filters, page: page - 1 })}>Previous</Link>}
          <span aria-current="page">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={adminOrdersHref({ ...filters, page: page + 1 })}>Next</Link>}
        </nav>
      )}
    </div>
  );
}

export async function AdminOrderDetails({ id, cookie, filters }: AdminOrdersProps & { id: string }) {
  const result = await fetchAdminOrder(id, cookie);
  if (!result.ok) return <OrdersError status={result.status} id={id} href={adminOrdersHref(filters, id)} />;
  const { order } = result.data;
  const money = createPriceFormatter(order.currency);
  const paymentStage = order.payment && paymentStages[order.payment.state];

  return (
    <div className="management-list admin-order-details">
      <Link className="management-link" href={adminOrdersHref(filters)}><ArrowLeft size={17} aria-hidden="true" /> Back to orders</Link>
      <div className="admin-order-detail-grid">
        <div className="management-list">
          <section className="management-panel" aria-labelledby="ordered-products-heading">
            <h2 id="ordered-products-heading">Products</h2>
            <ul className="admin-order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.seller.displayName}</small>
                    <small>Quantity {item.quantity}</small>
                  </div>
                  <div className="admin-order-item-price">
                    <strong>{money(item.totalInMinorUnits)}</strong>
                    {item.discountInMinorUnits > 0 && <small><del>{money(item.priceInMinorUnits * item.quantity)}</del></small>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="management-panel" aria-labelledby="order-buyer-heading">
            <h2 id="order-buyer-heading">Buyer</h2>
            <dl className="management-details-list">
              <div><dt>Name</dt><dd>{order.buyer.name}</dd></div>
              <div><dt>Email</dt><dd>{order.buyer.email}</dd></div>
              <div><dt>Account ID</dt><dd><code>{order.buyer.id}</code></dd></div>
            </dl>
          </section>
        </div>
        <div className="management-list">
          <section className="management-panel" aria-labelledby="admin-order-summary">
            <h2 id="admin-order-summary">Order summary</h2>
            <dl className="management-details-list">
              <div><dt>Order ID</dt><dd><code>{order.id}</code></dd></div>
              <div><dt>Order status</dt><dd><OrderStatus status={order.status} /></dd></div>
              <div><dt>Payment status</dt><dd><OrderStatus status={order.paymentStatus} /></dd></div>
              {order.payment?.gateway === "stripe" && <div><dt>Payment gateway</dt><dd>Stripe</dd></div>}
              {paymentStage && <div><dt>Payment stage</dt><dd>{paymentStage}</dd></div>}
              <div><dt>Checkout source</dt><dd>{order.source === "buy-now" ? "Buy now" : "Cart"}</dd></div>
              <div><dt>Subtotal</dt><dd>{money(order.totals.subtotalInMinorUnits)}</dd></div>
              <div><dt>Discount</dt><dd>{money(order.totals.discountInMinorUnits)}</dd></div>
              <div><dt>Total</dt><dd>{money(order.totals.totalInMinorUnits)} {order.currency}</dd></div>
            </dl>
          </section>
          <section className="management-panel" aria-labelledby="order-activity-heading">
            <h2 id="order-activity-heading">Activity</h2>
            <dl className="management-details-list">
              <div><dt>Placed</dt><dd><OrderDate value={order.createdAt} includeTime /></dd></div>
              {order.payment?.verifiedAt && <div><dt>Payment checked</dt><dd><OrderDate value={order.payment.verifiedAt} includeTime /></dd></div>}
              {order.fulfilledAt && <div><dt>Fulfilled</dt><dd><OrderDate value={order.fulfilledAt} includeTime /></dd></div>}
              <div><dt>Last updated</dt><dd><OrderDate value={order.updatedAt} includeTime /></dd></div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
