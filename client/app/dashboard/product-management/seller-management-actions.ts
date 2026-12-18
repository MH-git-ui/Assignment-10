"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { managementHref, readProductFilters, requestSellerManagement } from "../../../lib/product-management";
import type { ManagedStatus, ManagementFilters } from "../../../lib/product-management";

export type SellerManagementState = { error?: string; success?: string };

export async function manageSellerProduct(id: string, status: ManagedStatus, revision: number, filters: ManagementFilters, _previous: SellerManagementState, form: FormData): Promise<SellerManagementState> {
  const request = await headers();
  const result = await requestSellerManagement(id, request.get("cookie"), request.get("origin"), {
    action: form.get("action"), expectedStatus: status, expectedRevision: revision,
  });
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409 || result.status === 404) revalidatePath(`/dashboard/seller/products/${id}`);
    return { error: result.error };
  }

  revalidatePath("/dashboard/seller/products");
  revalidatePath(`/dashboard/seller/products/${id}`);
  revalidatePath("/dashboard/admin/products");
  revalidatePath(`/dashboard/admin/products/${id}`);
  revalidatePath("/explore");
  revalidatePath(`/products/${id}`);
  if (result.data.product.deleted) redirect(managementHref("seller", readProductFilters(filters.status, filters.q)));
  return { success: "Product archived." };
}
