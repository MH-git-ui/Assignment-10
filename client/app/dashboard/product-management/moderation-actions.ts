"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestModeration } from "../../../lib/product-management";
import type { ManagedStatus } from "../../../lib/product-management";

export type ModerationState = { error?: string; success?: string };

export async function moderateProduct(id: string, expectedStatus: ManagedStatus, expectedRevision: number, _previous: ModerationState, form: FormData): Promise<ModerationState> {
  const request = await headers();
  const action = form.get("action");
  const result = await requestModeration(id, request.get("cookie"), request.get("origin"), {
    action, expectedStatus, expectedRevision, reason: form.get("reason"),
  });

  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409 || result.status === 404) revalidatePath(`/dashboard/admin/products/${id}`);
    return { error: result.error };
  }

  revalidatePath("/dashboard/admin/products");
  revalidatePath(`/dashboard/admin/products/${id}`);
  revalidatePath("/explore");
  revalidatePath(`/products/${id}`);
  if (result.data.product.deleted) redirect("/dashboard/admin/products");
  return { success: `Product ${result.data.product.status}.` };
}
