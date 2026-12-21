import { ArrowUpRight, Boxes, CircleCheck, CircleDollarSign, CircleX, Clock, ReceiptText, Star } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { readSellerOverview, sellerReportHref } from "../../../lib/seller-reports";
import { BarChart } from "../bar-chart";
import "./overview.css";

const overviewPath = "/dashboard/seller";
const number = new Intl.NumberFormat("en");
const rating = new Intl.NumberFormat("en", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const monthFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const formatMonth = (month: string) => monthFormat.format(new Date(`${month}-01T00:00:00Z`));

export async function SellerOverview({ cookie }: { cookie: string | null }) {
  const result = await readSellerOverview(cookie);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(overviewPath));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel">
      <p role="alert">{result.error}</p>
      <a className="dashboard-message-link" href={overviewPath}>Try again</a>
    </section>;
  }

  const { products, totalSales, monthlySales, earnings, bestSellers, commissionPercent } = result.data;
  const cards = [
    { label: "Total products", value: number.format(products.total), icon: Boxes },
    { label: "Approved products", value: number.format(products.approved), icon: CircleCheck },
    { label: "Pending products", value: number.format(products.pending), icon: Clock },
    { label: "Rejected products", value: number.format(products.rejected), icon: CircleX },
    { label: "Total sales", value: number.format(totalSales), note: "Verified units sold", icon: ReceiptText },
    {
      label: "Average product rating",
      value: products.averageRating === null ? "No ratings yet" : `${rating.format(products.averageRating)} / 5`,
      icon: Star,
    },
  ];
  const earningsCharts = earnings.length ? earnings : [{
    currency: "",
    monthly: monthlySales.map(({ month }) => ({ month, netInMinorUnits: 0 })),
  }];
  return (
    <div className="seller-overview">
      <dl className="seller-overview-metrics" aria-label="Store totals">
        {cards.map(({ label, value, note, icon: Icon }) => (
          <div className="seller-overview-card" key={label}>
            <dt><Icon aria-hidden="true" size={19} />{label}</dt>
            <dd>{value}{note && <small>{note}</small>}</dd>
          </div>
        ))}
        <div className="seller-overview-card seller-overview-earnings">
          <dt><CircleDollarSign aria-hidden="true" size={19} />Estimated earnings</dt>
          {earnings.length ? earnings.map(({ currency, netInMinorUnits }) => (
            <dd key={currency}>{createPriceFormatter(currency)(netInMinorUnits)} <small>{currency}</small></dd>
          )) : <dd>{createPriceFormatter()(0)}</dd>}
        </div>
      </dl>
      <div className="seller-overview-charts">
        <BarChart
          id="seller-overview-sales"
          title="Monthly sales"
          description="Verified units sold over the last six months (UTC)."
          rows={monthlySales.map(({ month, unitsSold }) => ({ label: formatMonth(month), value: unitsSold }))}
          empty="No verified sales in this period."
          format={number.format}
        />
        {earningsCharts.map(({ currency, monthly }) => (
          <BarChart
            key={currency}
            id={`seller-overview-earnings-${currency || "empty"}`}
            title={earnings.length > 1 ? `Monthly earnings (${currency})` : "Monthly earnings"}
            description={`Last six months (UTC), after the ${commissionPercent}% platform commission.`}
            rows={monthly.map(({ month, netInMinorUnits }) => ({ label: formatMonth(month), value: netInMinorUnits }))}
            empty="No earnings in this period."
            format={createPriceFormatter(currency || undefined)}
          />
        ))}
      </div>
      <section className="seller-overview-bestsellers" aria-labelledby="seller-bestsellers-heading">
        <header>
          <div>
            <h2 id="seller-bestsellers-heading">Best-selling products</h2>
            <p>Ranked by all-time verified units sold.</p>
          </div>
          <Link className="dashboard-message-link" href={sellerReportHref("sales", 1)}>View sales <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </header>
        {bestSellers.length ? (
          <ol>
            {bestSellers.map(({ productId, name, unitsSold }) => (
              <li key={productId}><div><span>{name}</span><strong>{number.format(unitsSold)} sold</strong></div></li>
            ))}
          </ol>
        ) : <p>Products will appear here after their first verified sale.</p>}
      </section>
    </div>
  );
}
