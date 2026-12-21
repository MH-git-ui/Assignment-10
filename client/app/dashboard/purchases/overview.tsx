import { ArrowUpRight, CircleDollarSign, Download, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { readBuyerOverview } from "../../../lib/buyer-checkout";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { dashboardHref } from "../../../lib/roles";
import { purchasesHref } from "./my-purchases";
import "./overview.css";

const number = new Intl.NumberFormat("en");
const purchaseDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const downloadDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const overviewPath = dashboardHref("buyer");

export async function BuyerOverview({ cookie }: { cookie: string | null }) {
  const result = await readBuyerOverview(cookie);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(overviewPath));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel">
      <p role="alert">Buyer dashboard statistics are temporarily unavailable.</p>
      <a className="dashboard-message-link" href={overviewPath}>Try again</a>
    </section>;
  }

  const { totals, recentPurchases, recentDownloads } = result.data;
  const purchasesPath = purchasesHref();
  return (
    <div className="buyer-overview">
      <dl className="buyer-overview-totals" aria-label="Buyer totals">
        <div>
          <dt><ShoppingBag size={19} aria-hidden="true" />Total purchases</dt>
          <dd>{number.format(totals.purchases)}</dd>
        </div>
        <div className="buyer-overview-spending">
          <dt><CircleDollarSign size={19} aria-hidden="true" />Total amount spent</dt>
          {totals.spending.length ? totals.spending.map(({ currency, amountInMinorUnits }) => (
            <dd key={currency}>{createPriceFormatter(currency)(amountInMinorUnits)} <small>{currency}</small></dd>
          )) : <dd>{createPriceFormatter()(0)}</dd>}
        </div>
        <div>
          <dt><Download size={19} aria-hidden="true" />Downloadable products</dt>
          <dd>{number.format(totals.downloadable)}</dd>
        </div>
        <div>
          <dt><Star size={19} aria-hidden="true" />Total reviews</dt>
          <dd>{number.format(totals.reviews)}</dd>
        </div>
      </dl>
      <div className="buyer-overview-activity">
        <section aria-labelledby="buyer-recent-purchases">
          <header>
            <h2 id="buyer-recent-purchases">Recent purchases</h2>
            <Link className="dashboard-message-link" href={purchasesPath}>My Purchases <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </header>
          {recentPurchases.length ? <ul>
            {recentPurchases.map(({ orderId, purchasedAt, currency, amountInMinorUnits, names, itemCount }) => (
              <li key={orderId}>
                <div>
                  <Link href={`${purchasesPath}/${orderId}`}>{names.join(", ")}{itemCount > names.length && ` +${itemCount - names.length} more`}</Link>
                  <time dateTime={purchasedAt}>{purchaseDate.format(new Date(purchasedAt))}</time>
                </div>
                <strong>{createPriceFormatter(currency)(amountInMinorUnits)} <small>{currency}</small></strong>
              </li>
            ))}
          </ul> : <p>No completed purchases yet.</p>}
        </section>
        <section aria-labelledby="buyer-recent-downloads">
          <header><h2 id="buyer-recent-downloads">Recently accessed downloads</h2></header>
          {recentDownloads.length ? <ul>
            {recentDownloads.map(({ orderId, productId, name, downloadedAt }) => (
              <li key={`${orderId}-${productId}`}>
                <div>
                  <Link href={`${purchasesPath}/${orderId}`}>{name}</Link>
                  <time dateTime={downloadedAt}>{downloadDate.format(new Date(downloadedAt))} UTC</time>
                </div>
                <a className="buyer-overview-download" href={`/api/buyer/purchases/${orderId}/items/${productId}/download`} aria-label={`Download ${name} again`} referrerPolicy="no-referrer">
                  <Download size={17} aria-hidden="true" /> Download again
                </a>
              </li>
            ))}
          </ul> : <p>Downloads appear here after you access a purchased file.</p>}
        </section>
      </div>
    </div>
  );
}
