import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AccountAvatar, AccountDetails } from "../../../../components/account-details";
import { SignOutButton } from "../../../../components/sign-out-button";
import { getAccount } from "../../../../lib/auth-server";
import { dashboardHref, isRole, roleLabels } from "../../../../lib/roles";
import { RegistrationNotice } from "../../../profile/registration-notice";
import { DashboardUnavailable } from "../../dashboard-message";
import { dashboardSections } from "../../dashboard-routes";
import { AdminApplications } from "../../seller-applications/admin-applications";
import { AddProduct } from "../../add-product/add-product";

type DashboardProps = {
  params: Promise<{ role: string; section?: string[] }>;
  searchParams: Promise<{ welcome?: string; status?: string; page?: string }>;
};

export default async function RoleDashboard({ params, searchParams }: DashboardProps) {
  const [{ role, section }, { welcome, status, page }, requestHeaders] = await Promise.all([params, searchParams, headers()]);
  if (!isRole(role)) notFound();

  const path = section?.join("/") || "";
  const sections = dashboardSections[role];
  const current = sections.find((item) => item.path === path);
  if (!current) notFound();

  const session = await getAccount(requestHeaders.get("cookie"), role);
  if (session.status === "guest") redirect("/login");
  if (session.status === "forbidden") redirect("/unauthorized");
  if (session.status === "unavailable") return <DashboardUnavailable href={dashboardHref(role, path)} />;

  const { user } = session;
  const overview = path === "";
  const profile = path === "profile";
  const sellerApplications = role === "admin" && path === "sellers";
  const addProduct = role === "seller" && path === "products/add";

  return (
    <section className="dashboard" aria-labelledby="dashboard-heading">
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-title">
          <LayoutDashboard size={20} aria-hidden="true" /> {roleLabels[role]} dashboard
        </div>
        <nav className="dashboard-nav" aria-label={`${roleLabels[role]} dashboard navigation`}>
          {sections.map(({ path, label }) => (
            <Link href={dashboardHref(role, path)} key={path} aria-current={path === current.path ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="dashboard-sidebar-account">
          <AccountAvatar user={user} />
          <div><strong>{user.name}</strong><span>{roleLabels[role]}</span></div>
        </div>
      </aside>
      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <span>{current.label}</span>
          <div>
            <Link href={role === "admin" ? "/profile" : dashboardHref(role, "profile")}>My account</Link>
            <SignOutButton />
          </div>
        </div>
        <div className="dashboard-content">
          {welcome === "1" && overview && <RegistrationNotice />}
          <h1 id="dashboard-heading">{overview ? `Welcome, ${user.name}` : current.label}</h1>
          {overview && (
            <>
              <section className="dashboard-panel" aria-labelledby="dashboard-account-heading">
                <h2 id="dashboard-account-heading">Your account</h2>
                <AccountDetails user={user} />
                <Link className="dashboard-message-link" href={role === "admin" ? "/profile" : dashboardHref(role, "profile")}>View profile <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </section>
              {role === "buyer" && <>
                <Link className="dashboard-browse" href="/explore">Explore digital products <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link className="dashboard-browse" href="/become-a-seller">Become a seller <ArrowUpRight size={18} aria-hidden="true" /></Link>
              </>}
            </>
          )}
          {profile && (
            <section className="dashboard-panel" aria-label="Account information">
              <AccountAvatar user={user} />
              <AccountDetails user={user} />
            </section>
          )}
          {sellerApplications && <AdminApplications cookie={requestHeaders.get("cookie")} statusParam={status} pageParam={page} />}
          {addProduct && <AddProduct cookie={requestHeaders.get("cookie")} />}
          {!overview && !profile && !sellerApplications && !addProduct && (
            <div className="dashboard-panel dashboard-pending">
              <p>{current.label} will be available when this feature is built.</p>
              <Link className="dashboard-message-link" href={dashboardHref(role)}>Back to overview</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
