"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { AccountStatus, ManagedUser } from "../../../lib/admin-users";
import { setUserStatus } from "./actions";

export function AccountStatusControls({ user }: { user: ManagedUser }) {
  const nextStatus = user.accountStatus === "active" ? "blocked" : "active";
  const label = nextStatus === "blocked" ? "Block" : "Unblock";
  const [confirmation, setConfirmation] = useState<AccountStatus>();
  const [state, submit, pending] = useActionState(setUserStatus.bind(null, user.id, user.revision, nextStatus), {});
  const confirming = confirmation === nextStatus;
  const promptId = useId();
  const actionButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (confirming) {
      cancelButton.current?.focus();
      restoreFocus.current = true;
    } else if (restoreFocus.current) {
      actionButton.current?.focus();
      restoreFocus.current = false;
    }
  }, [confirming]);

  return (
    <div className="admin-user-status-controls">
      {confirming ? (
        <form action={submit} aria-busy={pending} aria-describedby={promptId}>
          <p id={promptId}>{nextStatus === "blocked" ? `Block ${user.name} from signing in and using their account?` : `Restore access for ${user.name}?`}</p>
          <div className="admin-user-actions">
            <button className={nextStatus === "blocked" ? "management-danger" : "management-primary"} type="submit" disabled={pending}>{pending ? "Saving…" : `Confirm ${label.toLowerCase()}`}</button>
            <button ref={cancelButton} className="management-secondary" type="button" onClick={() => setConfirmation(undefined)} disabled={pending}>Cancel</button>
          </div>
        </form>
      ) : (
        <button ref={actionButton} className={nextStatus === "blocked" ? "management-danger" : "management-secondary"} type="button" onClick={() => setConfirmation(nextStatus)} aria-label={`${label} ${user.name}`}>{label}</button>
      )}
      {!pending && state.error && <p className="admin-user-error" role="alert">{state.error}</p>}
      {!pending && !confirming && state.notice && <p className="admin-user-notice" role="status">{state.notice}</p>}
    </div>
  );
}
