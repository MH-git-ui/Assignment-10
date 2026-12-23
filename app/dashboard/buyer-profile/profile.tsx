import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { buyerRequest } from "../../../lib/buyer-checkout";
import { buyerProfilePath } from "../../../lib/buyer-profile";
import type { BuyerProfile } from "../../../lib/buyer-profile";
import { BuyerProfileForm } from "./profile-form";
import "./profile.css";

export async function BuyerProfilePanel({ cookie }: { cookie: string | null }) {
  const result = await buyerRequest<{ profile: BuyerProfile }>("/profile", cookie);
  if (result.ok) return <BuyerProfileForm profile={result.data.profile} />;
  if (result.status === 401) redirect(loginHref(buyerProfilePath));
  if (result.status === 403) redirect("/unauthorized");

  return <section className="dashboard-panel">
    <p role="alert">Your buyer profile is temporarily unavailable.</p>
    <a className="dashboard-message-link" href={buyerProfilePath}>Try again</a>
  </section>;
}
