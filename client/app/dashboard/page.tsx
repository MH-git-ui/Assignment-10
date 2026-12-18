import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAccount } from "../../lib/auth-server";
import { dashboardHref } from "../../lib/roles";
import { DashboardUnavailable } from "./dashboard-message";

export default async function DashboardIndex({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [requestHeaders, { welcome }] = await Promise.all([headers(), searchParams]);
  const session = await getAccount(requestHeaders.get("cookie"));
  if (session.status === "guest") redirect("/login");
  if (session.status === "forbidden") redirect("/unauthorized");
  if (session.status === "unavailable") return <DashboardUnavailable href="/dashboard" />;

  redirect(dashboardHref(session.user.role) + (welcome === "1" ? "?welcome=1" : ""));
}
