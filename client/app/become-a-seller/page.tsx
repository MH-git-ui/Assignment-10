import { ArrowUpRight, Clock3, Store, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ApplicationStatusBadge } from "../../components/application-status";
import { getAccount } from "../../lib/auth-server";
import { sellerRequest } from "../../lib/seller-applications";
import type { SellerApplication } from "../../lib/seller-applications";
import { RegistrationNotice } from "../profile/registration-notice";
import { SellerApplicationForm } from "./application-form";
import "./seller-applications.css";
import "../(auth)/auth.css";

export const metadata: Metadata = { title: "Become a seller", robots: { index: false, follow: false } };

const formatDate = (value: string) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

export default async function BecomeASeller({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [request, { welcome }] = await Promise.all([headers(), searchParams]);
  const cookie = request.get("cookie");
  const session = await getAccount(cookie);
  if (session.status === "guest") {
    return (
      <section className="seller-page frame" aria-labelledby="seller-heading">
        <div className="seller-intro">
          <h1 id="seller-heading">Become a seller</h1>
          <p>Sell digital products on PixelMart. Sign in as a Buyer to apply with your store name and a description of what you plan to sell. Once an Admin approves your application, you can publish products from your Seller Dashboard.</p>
        </div>
        <Link className="seller-primary seller-dashboard-link" href="/login?next=/become-a-seller">Sign in to apply <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </section>
    );
  }
  if (session.status === "forbidden" || (session.status === "signed-in" && session.user.role === "admin")) redirect("/unauthorized");

  if (session.status === "unavailable") {
    return <section className="seller-page frame"><h1>Become a seller</h1><p>We couldn’t load your account.</p><a className="seller-text-link" href="/become-a-seller">Try again</a></section>;
  }

  const result = await sellerRequest<{ role: "buyer" | "seller"; application: SellerApplication | null }>("/api/seller-applications/me", cookie);
  if (!result.ok) {
    if (result.status === 401) redirect("/login?next=/become-a-seller");
    if (result.status === 403) redirect("/unauthorized");
    return <section className="seller-page frame"><h1>Become a seller</h1><p>{result.message}</p><a className="seller-text-link" href="/become-a-seller">Try again</a></section>;
  }

  const { application, role } = result.data;
  const seller = role === "seller";
  const canApply = role === "buyer" && (!application || application.status === "rejected");

  return (
    <section className="seller-page frame" aria-labelledby="seller-heading">
      {welcome === "1" && <RegistrationNotice />}
      <div className="seller-intro">
        <h1 id="seller-heading">Become a seller</h1>
        <p>Share your work with PixelMart buyers. Tell us about your store so our team can review your application.</p>
      </div>
      <div className="seller-layout">
        <aside className="seller-process" aria-label="Seller application process">
          <h2>How it works</h2>
          <div><Store aria-hidden="true" size={22} /><div><strong>Apply</strong><p>Introduce your store and the products you plan to offer.</p></div></div>
          <div><Clock3 aria-hidden="true" size={22} /><div><strong>Review</strong><p>An Admin reviews your store information.</p></div></div>
          <div><ShieldCheck aria-hidden="true" size={22} /><div><strong>Start selling</strong><p>Approved creators receive access to the Seller Dashboard.</p></div></div>
        </aside>
        <div className="seller-content">
          {application && (
            <section className="seller-panel" aria-labelledby="application-heading">
              <div className="seller-panel-heading"><h2 id="application-heading">{application.source === "admin" ? "Your Seller access" : "Your application"}</h2><ApplicationStatusBadge status={application.status} /></div>
              <dl className="seller-details">
                <div><dt>Store name</dt><dd>{application.storeName}</dd></div>
                <div><dt>{application.source === "admin" ? "Granted" : "Submitted"}</dt><dd>{formatDate(application.submittedAt)}</dd></div>
                {application.source !== "admin" && application.reviewedAt && <div><dt>Reviewed</dt><dd>{formatDate(application.reviewedAt)}</dd></div>}
                {application.portfolioUrl && <div><dt>Portfolio</dt><dd><a className="seller-text-link" href={application.portfolioUrl} target="_blank" rel="noopener noreferrer">View portfolio</a></dd></div>}
              </dl>
              {application.description && <div className="seller-description"><strong>Store description</strong><p>{application.description}</p></div>}
              {application.status === "pending" && <p role="status">Your application is waiting for Admin review. Check back for an update.</p>}
              {application.status === "rejected" && <div className="seller-reason"><strong>Rejection reason</strong><p>{application.rejectionReason}</p></div>}
              {application.status === "approved" && seller && <p role="status">{application.source === "admin" ? "An Admin granted you Seller access." : "Your store application has been approved."}</p>}
              {application.status === "approved" && !seller && <p>Seller access is currently unavailable for this account.</p>}
              {application.status === "pending" && <a className="seller-text-link" href="/become-a-seller">Refresh status</a>}
            </section>
          )}
          {seller && <Link className="seller-primary seller-dashboard-link" href="/dashboard/seller">Go to Seller Dashboard <ArrowUpRight size={18} aria-hidden="true" /></Link>}
          {canApply && (
            <section className="seller-panel" aria-labelledby="store-heading">
              <h2 id="store-heading">{application ? "Revise your application" : "Tell us about your store"}</h2>
              <SellerApplicationForm key={application?.id} previous={application ?? undefined} />
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
