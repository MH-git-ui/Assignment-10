"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { buyerRequest } from "../../../lib/buyer-checkout";
import { buyerProfilePath } from "../../../lib/buyer-profile";
import type { BuyerProfile, BuyerProfileState } from "../../../lib/buyer-profile";

export async function saveBuyerProfile(previous: BuyerProfileState, form: FormData): Promise<BuyerProfileState> {
  const revision = form.get("revision");
  if (typeof revision !== "string" || !/^\d+$/.test(revision)) {
    return { profile: previous.profile, error: "Reload the profile before editing.", conflict: true };
  }

  const request = await headers();
  const result = await buyerRequest<{ profile: BuyerProfile }>("/profile", request.get("cookie"), {
    method: "PATCH",
    origin: request.get("origin"),
    body: {
      revision: Number(revision),
      name: form.get("name"),
      image: form.get("image"),
      phone: form.get("phone"),
      bio: form.get("bio"),
    },
  });
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(buyerProfilePath));
    if (result.status === 403) redirect("/unauthorized");
    return {
      profile: previous.profile,
      error: result.status >= 500 ? "Your profile could not be saved. Try again in a moment." : result.error,
      conflict: result.status === 409,
    };
  }

  revalidatePath(buyerProfilePath);
  return { profile: result.data.profile };
}
