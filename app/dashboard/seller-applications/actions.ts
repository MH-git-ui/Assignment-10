"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sellerRequest } from "../../../lib/seller-applications";
import type { ApplicationActionState } from "../../../lib/seller-applications";

export async function decideSellerApplication(applicantId: string, applicationId: string, _previous: ApplicationActionState, form: FormData): Promise<ApplicationActionState> {
  const request = await headers();
  const result = await sellerRequest(`/api/seller-applications/${encodeURIComponent(applicantId)}/decision`, request.get("cookie"), {
    origin: request.get("origin"),
    body: { applicationId, decision: form.get("decision"), reason: form.get("reason") },
  });

  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409) revalidatePath("/dashboard/admin/sellers");
    return { error: result.message };
  }

  revalidatePath("/dashboard/admin/sellers");
  return {};
}
