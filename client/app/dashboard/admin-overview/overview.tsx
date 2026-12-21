import { Boxes, CircleDollarSign, ClipboardCheck, ReceiptText, ShoppingBag, Store, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { authCookies } from "../../../lib/auth-server";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { serverApiUrl } from "../../../lib/server-api";
import "./overview.css";

type Overview = {
  totals: {
    users: number;
    sellers: number;
    buyers: number;
    products: number;
    pendingProducts: number;
    pendingSellerApplications: number;
    orders: number;
    revenue: { currency: string; amountInMinorUnits: number; monthly: number[] }[];
  };
  monthly: { month: string; sales: number; registrations: number }[];
  categories: { category: string; count: number }[];
};

const overviewPath = "/dashboard/admin";
const number = new Intl.NumberFormat("en");
const monthFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const formatMonth = (month: string) => monthFormat.format(new Date(`${month}-01T00:00:00Z`));

async function fetchOverview(cookie: string | null) {
  try {
    const response = await fetch(serverApiUrl("/api/admin/overview"), {
      headers: { cookie: authCookies(cookie) },
      cache: "no-store",
      signal: AbortSignal.timeout(7_000),
    });
    if (!response.ok) return { status: response.status };
    const data: Overview = await response.json();
    return { status: response.status, data };
  } catch {
    return { status: 503 };
  }
}

function BarChart({ id, title, description, rows, empty, format }: {
  id: string;
  title: string;
  description: string;
  rows: { label: string; value: number }[];
  empty: string;
  format: (value: number) => string;
}) {
  const max = rows.reduce((largest, row) => Math.max(largest, row.value), 0);
  return (
    <section className="admin-overview-chart" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      {max === 0 && <p className="admin-overview-empty">{empty}</p>}
      {rows.length > 0 && (
        <ul className="admin-overview-bars">
          {rows.map(({ label, value }) => (
            <li key={label}>
              <div><span>{label}</span><strong>{format(value)}</strong></div>
              <span className="admin-overview-track" aria-hidden="true">
                <span style={{ width: `${max > 0 ? 100 * value / max : 0}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export async function AdminOverview({ cookie }: { cookie: string | null }) {
  const { status, data } = await fetchOverview(cookie);
  if (status === 401) redirect(loginHref(overviewPath));
  if (status === 403) redirect("/unauthorized");
  if (!data) return (
    <section className="dashboard-panel">
      <p role="alert">Dashboard statistics are temporarily unavailable.</p>
      <a className="dashboard-message-link" href={overviewPath}>Try again</a>
    </section>
  );

  const { totals, monthly, categories } = data;
  const cards = [
    { label: "Total users", value: totals.users, icon: Users },
    { label: "Total sellers", value: totals.sellers, icon: Store },
    { label: "Total buyers", value: totals.buyers, icon: ShoppingBag },
    { label: "Total products", value: totals.products, icon: Boxes },
    { label: "Pending approvals", value: totals.pendingProducts + totals.pendingSellerApplications, icon: ClipboardCheck },
    { label: "Total orders", value: totals.orders, icon: ReceiptText },
  ];
  const pendingLinks = [
    { href: `${overviewPath}/products?status=pending`, label: "Product submissions", value: totals.pendingProducts },
    { href: `${overviewPath}/sellers?status=pending`, label: "Seller applications", value: totals.pendingSellerApplications },
  ];
  const revenueCharts = totals.revenue.length ? totals.revenue : [{ currency: "", monthly: monthly.map(() => 0) }];
  return (
    <div className="admin-overview">
      <dl className="admin-overview-metrics" aria-label="All-time totals">
        {cards.map(({ label, value, icon: Icon }) => (
          <div className="admin-overview-card" key={label}>
            <dt><Icon aria-hidden="true" size={19} />{label}</dt>
            <dd>{number.format(value)}</dd>
          </div>
        ))}
        <div className="admin-overview-card admin-overview-revenue">
          <dt><CircleDollarSign aria-hidden="true" size={19} />Verified gross revenue</dt>
          {totals.revenue.length ? totals.revenue.map(({ currency, amountInMinorUnits }) => (
            <dd key={currency}>{createPriceFormatter(currency)(amountInMinorUnits)} <small>{currency}</small></dd>
          )) : <dd>{createPriceFormatter()(0)}</dd>}
        </div>
      </dl>
      <nav className="admin-overview-approvals" aria-label="Pending approval queues">
        {pendingLinks.map(({ href, label, value }) => (
          <Link key={href} href={href}>{label} <strong>{number.format(value)}</strong></Link>
        ))}
      </nav>
      <div className="admin-overview-charts">
        <BarChart
          id="admin-overview-sales"
          title="Monthly sales"
          description="Verified paid orders over the last six months (UTC)."
          rows={monthly.map(({ month, sales }) => ({ label: formatMonth(month), value: sales }))}
          empty="No verified paid orders in this period."
          format={number.format}
        />
        {revenueCharts.map(({ currency, monthly: amounts }) => (
          <BarChart
            key={currency}
            id={`admin-overview-revenue-${currency || "empty"}`}
            title={totals.revenue.length > 1 ? `Monthly gross revenue (${currency})` : "Monthly gross revenue"}
            description="Verified payment totals over the last six months (UTC)."
            rows={monthly.map(({ month }, index) => ({ label: formatMonth(month), value: amounts[index] }))}
            empty="No revenue in this period."
            format={createPriceFormatter(currency || undefined)}
          />
        ))}
        <BarChart
          id="admin-overview-registrations"
          title="User registrations"
          description="New accounts over the last six months (UTC)."
          rows={monthly.map(({ month, registrations }) => ({ label: formatMonth(month), value: registrations }))}
          empty="No registrations in this period."
          format={number.format}
        />
        <BarChart
          id="admin-overview-categories"
          title="Products by category"
          description="Catalog products across all moderation statuses."
          rows={categories.map(({ category, count }) => ({ label: category || "Uncategorized", value: count }))}
          empty="No products in the catalog yet."
          format={number.format}
        />
      </div>
    </div>
  );
}
