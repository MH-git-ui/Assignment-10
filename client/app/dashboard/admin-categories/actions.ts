"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminCategoriesPath, createCategory, updateCategory } from "../../../lib/admin-categories";
import type { CategoryFormState } from "../../../lib/admin-categories";
import { loginHref } from "../../../lib/auth-return";

export async function saveCategory(target: { slug: string; revision: number } | null, previous: CategoryFormState, form: FormData): Promise<CategoryFormState> {
  const name = form.get("name");
  const active = form.get("active");
  const slug = form.get("slug");
  if (typeof name !== "string" || (target ? active !== "true" && active !== "false" : typeof slug !== "string")) {
    return { ...previous, error: "Check the category name and options." };
  }

  const request = await headers();
  const cookie = request.get("cookie");
  const origin = request.get("origin");
  const result = target
    ? await updateCategory(cookie, origin, target.slug, { name, active: active === "true", revision: target.revision })
    : await createCategory(cookie, origin, name, typeof slug === "string" ? slug.trim() : "");
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminCategoriesPath));
    if (result.status === 403) redirect("/unauthorized");
    return { ...previous, error: result.error };
  }
  revalidatePath(adminCategoriesPath);
  return { saved: result.data.category };
}
