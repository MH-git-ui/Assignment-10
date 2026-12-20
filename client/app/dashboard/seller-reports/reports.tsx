import { ArrowUpRight, ReceiptText } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { readSellerEarnings, readSellerSales, sellerReportHref } from "../../../lib/seller-reports";
import type { ReportAmounts, SellerReport } from "../../../lib/seller-reports";
import "./reports.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const numberFormat = new Intl.NumberFormat("en");

function ReportError({ report, page, status, error }: { report: SellerReport; page: number; status: number; error: string }) {
  const href = sellerReportHref(report, page);
  if (status === 401) redirect(loginHref(href));
  if (status === 403) redirect("/unauthorized");
  return <section className="dashboard-panel"><p role="alert">{error}</p><a className="seller-report-link" href={href}>Try again</a></section>;
}

function EmptyHistory({ report, page }: { report: SellerReport; page: number }) {
  return <section className="seller-report-empty">
    <ReceiptText size={35} aria-hidden="true" strokeWidth={1.6} />
    <h2>{page === 1 ? "No verified sales yet" : "No results on this page"}</h2>
    {page === 1 && <p>Your sales appear here after payment is verified.</p>}
    <Link className="seller-report-link" href={page === 1 ? "/dashboard/seller/products" : sellerReportHref(report, 1)}>
      {page === 1 ? "Go to My Products" : "Return to the first page"} <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  </section>;
}

function Pagination({ report, page, hasNext }: { report: SellerReport; page: number; hasNext: boolean }) {
  if (page === 1 && !hasNext) return null;
  return <nav className="seller-report-pagination" aria-label={report === "sales" ? "Sales pages" : "Earnings history pages"}>
    {page > 1 && <Link className="seller-report-link" href={sellerReportHref(report, page - 1)}>Previous</Link>}
    <span>Page {page}</span>
    {hasNext && <Link className="seller-report-link" href={sellerReportHref(report, page + 1)}>Next</Link>}
  </nav>;
}

function AmountCells({ amounts, currency }: { amounts: ReportAmounts; currency: string }) {
  const money = createPriceFormatter(currency);
  return <>
    <td data-label="Gross" className="seller-report-money">{money(amounts.grossInMinorUnits)}</td>
    <td data-label="Commission" className="seller-report-money">{money(amounts.commissionInMinorUnits)}</td>
    <td data-label="Net earnings" className="seller-report-money seller-report-net">{money(amounts.netInMinorUnits)}</td>
  </>;
}

export async function SellerSales({ cookie, page }: { cookie: string | null; page: number }) {
  const result = await readSellerSales(cookie, page);
  if (!result.ok) return <ReportError report="sales" page={page} status={result.status} error={result.error} />;
  const { sales, hasNext, commissionPercent } = result.data;
  return <div className="seller-report">
    <div className="seller-report-toolbar">
      <p>Verified paid sales for your products. Purchase dates use UTC.</p>
      <Link className="seller-report-link" href={sellerReportHref("earnings", 1)}>View earnings <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
    {sales.length === 0 ? <EmptyHistory report="sales" page={page} /> : <>
      <div className="seller-report-table-wrap" role="region" aria-label="Verified sales" tabIndex={0}>
        <table className="seller-report-table sales-table">
          <thead><tr><th scope="col">Order ID</th><th scope="col">Product</th><th scope="col">Purchase date</th><th scope="col">Quantity</th><th scope="col">Currency</th><th scope="col">Gross sale</th><th scope="col">Commission ({commissionPercent}%)</th><th scope="col">Net earnings</th></tr></thead>
          <tbody>{sales.map((sale) => <tr key={`${sale.orderId}-${sale.productId}`}>
            <td data-label="Order ID" className="seller-sale-id">{sale.orderId}</td>
            <td data-label="Product" className="seller-sale-product">{sale.productName}</td>
            <td data-label="Purchase date"><time dateTime={sale.paidAt}>{dateFormat.format(new Date(sale.paidAt))}</time></td>
            <td data-label="Quantity">{numberFormat.format(sale.quantity)}</td>
            <td data-label="Currency">{sale.currency}</td>
            <AmountCells amounts={sale} currency={sale.currency} />
          </tr>)}</tbody>
        </table>
      </div>
      <Pagination report="sales" page={page} hasNext={hasNext} />
    </>}
  </div>;
}

export async function SellerEarnings({ cookie, page }: { cookie: string | null; page: number }) {
  const result = await readSellerEarnings(cookie, page);
  if (!result.ok) return <ReportError report="earnings" page={page} status={result.status} error={result.error} />;
  const { totals, history, hasNext, commissionPercent } = result.data;

  return <div className="seller-report">
    <div className="seller-report-toolbar">
      <p>The platform commission is {commissionPercent}% per sale, rounded to the nearest cent.</p>
      <Link className="seller-report-link" href={sellerReportHref("sales", 1)}>View sales <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
    {totals.length > 0 && <section className="seller-earnings-totals" aria-labelledby="seller-earnings-totals">
      <h2 id="seller-earnings-totals">All-time earnings</h2>
      {totals.map((total) => {
        const money = createPriceFormatter(total.currency);
        return <div className="seller-earnings-currency" key={total.currency}>
          <h3>{total.currency}</h3>
          <dl className="seller-earnings-metrics">
            <div><dt>Gross sales</dt><dd>{money(total.grossInMinorUnits)}</dd></div>
            <div><dt>Platform commission</dt><dd>{money(total.commissionInMinorUnits)}</dd></div>
            <div className="seller-earnings-estimated"><dt>Estimated net earnings</dt><dd>{money(total.netInMinorUnits)}</dd></div>
          </dl>
        </div>;
      })}
    </section>}
    {history.length === 0 ? <EmptyHistory report="earnings" page={page} /> : <section className="seller-report" aria-labelledby="seller-earnings-history">
      <header className="seller-earnings-heading"><h2 id="seller-earnings-history">Monthly earnings history</h2><p>Grouped by payment month in UTC.</p></header>
      <div className="seller-report-table-wrap" role="region" aria-label="Monthly earnings" tabIndex={0}>
        <table className="seller-report-table earnings-table">
          <thead><tr><th scope="col">Month</th><th scope="col">Currency</th><th scope="col">Units sold</th><th scope="col">Gross sales</th><th scope="col">Commission</th><th scope="col">Net earnings</th></tr></thead>
          <tbody>{history.map((month) => <tr key={`${month.month}-${month.currency}`}>
            <td data-label="Month" className="seller-sale-product"><time dateTime={month.month}>{monthFormat.format(new Date(`${month.month}-01T00:00:00Z`))}</time></td>
            <td data-label="Currency">{month.currency}</td>
            <td data-label="Units sold">{numberFormat.format(month.unitsSold)}</td>
            <AmountCells amounts={month} currency={month.currency} />
          </tr>)}</tbody>
        </table>
      </div>
      <Pagination report="earnings" page={page} hasNext={hasNext} />
    </section>}
  </div>;
}
