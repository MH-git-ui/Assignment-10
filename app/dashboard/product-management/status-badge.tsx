import type { ManagedStatus } from "../../../lib/product-management";

const labels: Record<ManagedStatus, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected", archived: "Archived" };

export function ManagedStatusBadge({ status }: { status: ManagedStatus }) {
  return <span className={`management-status status-${status}`}>{labels[status]}</span>;
}
