"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sellerRequest } from "../../lib/seller-applications";
import type { ApplicationActionState } from "../../lib/seller-applications";

export async function submitSellerApplication(_previous: ApplicationActionState, form: FormData): Promise<ApplicationActionState> {
  const request = await headers();
  const result = await sellerRequest("/api/seller-applications/me", request.get("cookie"), {
    origin: request.get("origin"),
    body: { storeName: form.get("storeName"), description: form.get("description"), portfolioUrl: form.get("portfolioUrl") },
  });

  if (!result.ok) {
    if (result.status === 401) redirect("/login?next=/become-a-seller");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 409) revalidatePath("/become-a-seller");
    return { error: result.message };
  }

  revalidatePath("/become-a-seller");
  return {};
}
