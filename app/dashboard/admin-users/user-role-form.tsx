"use client";

import { useActionState, useState } from "react";
import type { UserDetails } from "../../../lib/admin-users";
import { isRole, roleLabels, roles } from "../../../lib/roles";
import type { Role } from "../../../lib/roles";
import { setUserRole } from "./actions";

export function UserRoleForm({ user, ownAccount }: { user: UserDetails; ownAccount: boolean }) {
  const [state, submit, pending] = useActionState(setUserRole.bind(null, user.id, user.revision), {});
  const [draftRole, setDraftRole] = useState<Role | "">("");
  const [storeName, setStoreName] = useState(user.name.length >= 2 ? user.name.slice(0, 80) : `${user.name} Store`.trim());
  const selected = draftRole === user.role ? "" : draftRole;
  const newStore = selected === "seller" && !user.sellerStoreName;

  return (
    <section className="management-panel admin-role-panel" id="change-role" aria-labelledby="change-role-heading">
      <h2 id="change-role-heading">Change role</h2>
      <form className="admin-role-form" action={submit} aria-busy={pending}>
        <label className="management-field">
          New role
          <select name="role" required value={selected} onChange={(event) => setDraftRole(isRole(event.target.value) ? event.target.value : "")}>
            <option value="">Select a role</option>
            {roles.map((role) => <option key={role} value={role} disabled={role === user.role}>{roleLabels[role]}{role === user.role ? " (current)" : ""}</option>)}
          </select>
        </label>
        {newStore && (
          <label className="management-field">
            Public store name
            <input name="storeName" value={storeName} onChange={(event) => setStoreName(event.target.value)} minLength={2} maxLength={80} required />
          </label>
        )}
        {selected === "seller" && (user.sellerStoreApproved
          ? <p>This restores access to {user.sellerStoreName}.</p>
          : <p>This grants Seller access and approves {user.sellerStoreName || "the new store"}.</p>)}
        {selected === "admin" && <p>This grants full Admin access.</p>}
        {ownAccount && selected && <p>You’ll be taken to your new dashboard after saving.</p>}
        <button type="submit" className="management-primary" disabled={pending || !selected}>{pending ? "Saving…" : "Save role change"}</button>
        {!pending && state.error && <p className="admin-user-error" role="alert">{state.error}</p>}
        {!pending && state.notice && !selected && <p className="admin-user-notice" role="status">{state.notice}</p>}
      </form>
    </section>
  );
}
