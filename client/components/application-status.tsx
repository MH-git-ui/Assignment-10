import type { ApplicationStatus } from "../lib/seller-applications";

const labels: Record<ApplicationStatus, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected" };

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return <span className={`seller-status seller-status-${status}`}>{labels[status]}</span>;
}
