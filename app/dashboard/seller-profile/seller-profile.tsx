import { redirect } from "next/navigation";
import { loginHref } from "../../../lib/auth-return";
import { requestSellerProfile, sellerProfilePath, storeHref } from "../../../lib/seller-profile";
import { ProfileForm } from "./profile-form";
import "./seller-profile.css";

export async function SellerProfilePanel({ cookie, accountEmail }: { cookie: string | null; accountEmail: string }) {
  const result = await requestSellerProfile(cookie);
  if (result.ok) {
    return <ProfileForm profile={result.profile} accountEmail={accountEmail} profileHref={sellerProfilePath} publicHref={storeHref(result.profile.id)} />;
  }
  if (result.status === 401) redirect(loginHref(sellerProfilePath));

  return (
    <div className="dashboard-panel">
      <p role="status">{result.message}</p>
      {result.status >= 500 && <a className="dashboard-message-link" href={sellerProfilePath}>Try again</a>}
    </div>
  );
}
