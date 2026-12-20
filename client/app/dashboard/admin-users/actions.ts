"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminUsersPath, requestAccountRole, requestAccountStatus } from "../../../lib/admin-users";
import type { AccountStatus, UserChangeState } from "../../../lib/admin-users";
import { loginHref } from "../../../lib/auth-return";
import { isRole, roleLabels } from "../../../lib/roles";

function refreshUser(id: string, result: Awaited<ReturnType<typeof requestAccountStatus>>) {
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminUsersPath));
    if (result.code === "FORBIDDEN" || result.code === "ACCOUNT_BLOCKED") redirect("/unauthorized");
    if (result.code !== "STATUS_CHANGED" && result.status !== 404) return { error: result.error };
  }
  revalidatePath(adminUsersPath);
  revalidatePath(`${adminUsersPath}/${id}`);
  return result.ok ? undefined : { error: result.error };
}

export async function setUserStatus(id: string, revision: number, status: AccountStatus, _previous: UserChangeState): Promise<UserChangeState> {
  const request = await headers();
  const result = await requestAccountStatus(id, status, revision, request.get("cookie"), request.get("origin"));
  return refreshUser(id, result) ?? { notice: status === "blocked" ? "Account blocked." : "Account unblocked." };
}

export async function setUserRole(id: string, revision: number, _previous: UserChangeState, form: FormData): Promise<UserChangeState> {
  const role = form.get("role");
  if (!isRole(role)) return { error: "Choose Buyer, Seller, or Admin." };
  const input = form.get("storeName");
  const storeName = typeof input === "string" ? input : undefined;
  const request = await headers();
  const result = await requestAccountRole(id, role, revision, storeName, request.get("cookie"), request.get("origin"));
  const error = refreshUser(id, result);
  if (!result.ok) return error ?? { error: result.error };

  revalidatePath("/dashboard/admin/sellers");
  if (result.data.ownAccount && result.data.user.role !== "admin") redirect("/dashboard");
  return { notice: `Role changed to ${roleLabels[result.data.user.role]}.` };
}
