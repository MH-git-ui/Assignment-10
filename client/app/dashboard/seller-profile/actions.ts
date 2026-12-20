"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { requestSellerProfile, sellerProfilePath, storeHref } from "../../../lib/seller-profile";
import type { ProfileActionState } from "../../../lib/seller-profile";

export async function saveSellerProfile(previous: ProfileActionState, form: FormData): Promise<ProfileActionState> {
  const revision = form.get("revision");
  if (typeof revision !== "string" || !/^\d+$/.test(revision)) {
    return { profile: previous.profile, error: "Reload the profile before editing.", conflict: true };
  }
  const request = await headers();
  const result = await requestSellerProfile(request.get("cookie"), {
    origin: request.get("origin"),
    fields: {
      revision: Number(revision),
      name: String(form.get("name") ?? ""),
      image: String(form.get("image") ?? ""),
      bio: String(form.get("bio") ?? ""),
      contactEmail: String(form.get("contactEmail") ?? ""),
      contactPhone: String(form.get("contactPhone") ?? ""),
      websiteUrl: String(form.get("websiteUrl") ?? ""),
    },
  });

  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(sellerProfilePath));
    if (result.status === 403) redirect("/unauthorized");
    return { profile: previous.profile, error: result.message, conflict: result.status === 409 };
  }

  revalidatePath(sellerProfilePath);
  revalidatePath(storeHref(result.profile.id));
  return { profile: result.profile };
}
