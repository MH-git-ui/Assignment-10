import Link from "next/link";
import { redirect } from "next/navigation";
import { ApplicationStatusBadge } from "../../../components/application-status";
import { sellerRequest } from "../../../lib/seller-applications";
import type { ApplicationList, StatusFilter } from "../../../lib/seller-applications";
import { ReviewControls } from "./review-controls";
import "../../become-a-seller/seller-applications.css";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" }, { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" },
];
const formatDate = (value: string) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

function applicationsHref(status: StatusFilter, page = 1) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return `/dashboard/admin/sellers${params.size ? `?${params}` : ""}`;
}

export async function AdminApplications({ cookie, statusParam, pageParam }: { cookie: string | null; statusParam?: string; pageParam?: string }) {
  const status = filters.find(({ value }) => value === statusParam)?.value ?? "all";
  const page = pageParam && /^\d+$/.test(pageParam) && Number(pageParam) > 0 && Number(pageParam) <= 1_000_000 ? Number(pageParam) : 1;
  const params = new URLSearchParams({ status, page: String(page) });
  const result = await sellerRequest<ApplicationList>(`/api/seller-applications?${params}`, cookie);
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    return <div className="seller-panel"><p>{result.message}</p> <a className="seller-text-link" href={applicationsHref(status, page)}>Try again</a></div>;
  }

  const { applications, pagination } = result.data;

  return (
    <div className="seller-admin">
      <div className="seller-admin-toolbar">
        <nav aria-label="Filter seller applications" className="seller-filter-tabs">
          {filters.map(({ value, label }) => <Link key={value} href={applicationsHref(value)} aria-current={status === value ? "page" : undefined}>{label}</Link>)}
        </nav>
        <span>{pagination.total} {pagination.total === 1 ? "application" : "applications"}</span>
      </div>
      {applications.length === 0 && (
        <div className="seller-panel"><p>{pagination.total ? "No applications on this page." : "No applications match this filter."}</p>{pagination.total > 0 && <Link className="seller-text-link" href={applicationsHref(status)}>Go to first page</Link>}</div>
      )}
      <div className="seller-admin-list">
        {applications.map(({ applicant, application }) => (
          <article className="seller-panel seller-admin-card" key={application.id} aria-label={`Application from ${applicant.name}: ${application.storeName}`}>
            <div className="seller-panel-heading"><h2>{application.storeName}</h2><ApplicationStatusBadge status={application.status} /></div>
            <dl className="seller-details">
              <div><dt>Applicant</dt><dd>{applicant.name}</dd></div>
              <div><dt>Email</dt><dd>{applicant.email}</dd></div>
              <div><dt>Account</dt><dd>{applicant.role} · {applicant.accountStatus}</dd></div>
              <div><dt>Submitted</dt><dd>{formatDate(application.submittedAt)}</dd></div>
              {application.reviewedAt && <div><dt>Reviewed</dt><dd>{formatDate(application.reviewedAt)}</dd></div>}
              {application.portfolioUrl && <div><dt>Portfolio</dt><dd><a href={application.portfolioUrl} target="_blank" rel="noopener noreferrer" className="seller-text-link">View portfolio</a></dd></div>}
            </dl>
            <div className="seller-description"><strong>Store description</strong><p>{application.description}</p></div>
            {application.rejectionReason && <div className="seller-reason"><strong>Rejection reason</strong><p>{application.rejectionReason}</p></div>}
            {application.status === "pending" && (applicant.role === "buyer" && applicant.accountStatus === "active" ? (
              <ReviewControls applicantId={applicant.id} applicationId={application.id} />
            ) : <p className="seller-review-unavailable">This applicant is no longer an active Buyer.</p>)}
          </article>
        ))}
      </div>
      {pagination.totalPages > 1 && (
        <nav className="seller-pagination" aria-label="Seller application pages">
          {page > 1 && <Link href={applicationsHref(status, page - 1)}>Previous</Link>}
          <span>Page {page} of {pagination.totalPages}</span>
          {page < pagination.totalPages && <Link href={applicationsHref(status, page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
