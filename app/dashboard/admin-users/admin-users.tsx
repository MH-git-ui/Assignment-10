import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { adminUsersHref, adminUsersPath, fetchUser, fetchUsers } from "../../../lib/admin-users";
import type { AccountStatus, UserFilters } from "../../../lib/admin-users";
import { loginHref } from "../../../lib/auth-return";
import { roleLabels } from "../../../lib/roles";
import { AccountStatusControls } from "./account-status-controls";
import { UserRoleForm } from "./user-role-form";
import "../product-management/product-management.css";
import "./admin-users.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function UserDate({ date }: { date: string | null }) {
  return date ? <time dateTime={date}>{dateFormat.format(new Date(date))}</time> : "Unavailable";
}

function StatusBadge({ status }: { status: AccountStatus }) {
  return <span className={`management-status ${status === "active" ? "status-approved" : "status-rejected"}`}>{status === "active" ? "Active" : "Blocked"}</span>;
}

function UsersError({ status, error, href }: { status: number; error: string; href: string }) {
  if (status === 401) redirect(loginHref(adminUsersPath));
  if (status === 403) redirect("/unauthorized");
  if (status === 404) notFound();
  return <section className="management-panel"><p role="status">{error}</p><a className="management-link" href={href}>Try again</a></section>;
}

type AdminUsersProps = { cookie: string | null; filters: UserFilters; adminId: string };

export async function AdminUsers({ cookie, filters, adminId }: AdminUsersProps) {
  const result = await fetchUsers(filters, cookie);
  if (!result.ok) return <UsersError status={result.status} error={result.error} href={adminUsersHref(filters)} />;

  const { users, pagination: { page, total, totalPages } } = result.data;

  return (
    <div className="management-list">
      <div className="management-toolbar">
        <Form key={filters.q} action={adminUsersPath} className="management-search" role="search">
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="user-search">Search by name or email</label>
          <input id="user-search" name="q" type="search" maxLength={120} defaultValue={filters.q} placeholder="Name or email" />
          <button className="management-primary" type="submit">Search</button>
        </Form>
        <span className="management-count">{total} {total === 1 ? "user" : "users"}</span>
      </div>
      {users.length ? (
        <div className="management-table-wrap" role="region" aria-label="Registered users" tabIndex={0}>
          <table className="management-table admin-users-table" aria-label="Registered users">
            <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Account status</th><th scope="col">Registration date</th><th scope="col">Actions</th></tr></thead>
            <tbody>{users.map((user) => (
              <tr key={user.id}>
                <td className="admin-user-name"><strong>{user.name}</strong>{user.id === adminId && <small>Your account</small>}</td>
                <td data-label="Email">{user.email}</td>
                <td data-label="Role">{roleLabels[user.role]}</td>
                <td data-label="Account status"><StatusBadge status={user.accountStatus} /></td>
                <td data-label="Registration date"><UserDate date={user.createdAt} /></td>
                <td className="management-action-cell">
                  <div className="admin-user-actions">
                    <Link className="management-link management-review-link" href={adminUsersHref(filters, user.id)} aria-label={`View details for ${user.name}`}>View details <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    <Link className="management-link management-review-link" href={`${adminUsersHref(filters, user.id)}#change-role`} aria-label={`Change role for ${user.name}`}>Change role</Link>
                    {user.id !== adminId && <AccountStatusControls user={user} />}
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : (
        <section className="management-panel">
          <p>{total ? "No users on this page." : filters.q ? "No users match this search." : "No registered users."}</p>
          {total > 0 && <Link className="management-link" href={adminUsersHref({ ...filters, page: 1 })}>Go to first page</Link>}
          {filters.q && total === 0 && <Link className="management-link" href={adminUsersPath}>Clear search</Link>}
        </section>
      )}
      {totalPages > 1 && (
        <nav className="management-pagination" aria-label="User management pages">
          {page > 1 && <Link href={adminUsersHref({ ...filters, page: page - 1 })}>Previous</Link>}
          <span aria-current="page">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={adminUsersHref({ ...filters, page: page + 1 })}>Next</Link>}
        </nav>
      )}
    </div>
  );
}

export async function AdminUserDetails({ id, cookie, filters, adminId }: AdminUsersProps & { id: string }) {
  const result = await fetchUser(id, cookie);
  if (!result.ok) return <UsersError status={result.status} error={result.error} href={adminUsersHref(filters, id)} />;
  const { user } = result.data;
  return (
    <div className="management-list admin-user-detail">
      <Link className="management-link" href={adminUsersHref(filters)}><ArrowLeft size={16} aria-hidden="true" /> Back to users</Link>
      <section className="management-panel" aria-labelledby="managed-user-name">
        <div className="management-heading"><h2 id="managed-user-name">{user.name}</h2><StatusBadge status={user.accountStatus} /></div>
        <dl className="management-details-list">
          <div><dt>Account ID</dt><dd>{user.id}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Email verified</dt><dd>{user.emailVerified ? "Yes" : "No"}</dd></div>
          <div><dt>Role</dt><dd>{roleLabels[user.role]}</dd></div>
          <div><dt>Registration date</dt><dd><UserDate date={user.createdAt} /></dd></div>
          <div><dt>Last updated</dt><dd><UserDate date={user.updatedAt} /></dd></div>
        </dl>
        {user.id === adminId ? <p className="admin-user-self">Your account</p> : <AccountStatusControls user={user} />}
      </section>
      <UserRoleForm key={user.id} user={user} ownAccount={user.id === adminId} />
    </div>
  );
}
