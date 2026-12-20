"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminUsersPath, requestAccountStatus } from "../../../lib/admin-users";
import type { AccountStatus, UserStatusState } from "../../../lib/admin-users";
import { loginHref } from "../../../lib/auth-return";

export async function setUserStatus(id: string, revision: number, status: AccountStatus, _previous: UserStatusState): Promise<UserStatusState> {
  const request = await headers();
  const result = await requestAccountStatus(id, status, revision, request.get("cookie"), request.get("origin"));
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminUsersPath));
    if (result.code === "FORBIDDEN" || result.code === "ACCOUNT_BLOCKED") redirect("/unauthorized");
    if (result.code !== "STATUS_CHANGED" && result.status !== 404) return { error: result.error };
  }
  revalidatePath(adminUsersPath);
  revalidatePath(`${adminUsersPath}/${id}`);
  if (!result.ok) return { error: result.error };
  return { notice: status === "blocked" ? "Account blocked." : "Account unblocked." };
}
