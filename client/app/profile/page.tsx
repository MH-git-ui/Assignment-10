import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AccountAvatar, AccountDetails } from "../../components/account-details";
import { SignOutButton } from "../../components/sign-out-button";
import { getAccount } from "../../lib/auth-server";
import { RegistrationNotice } from "./registration-notice";
import "../(auth)/auth.css";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [requestHeaders, { welcome }] = await Promise.all([headers(), searchParams]);
  const session = await getAccount(requestHeaders.get("cookie"));
  if (session.status === "guest") redirect("/login");
  if (session.status === "forbidden") redirect("/unauthorized");

  if (session.status === "unavailable") {
    return (
      <section className="auth-account frame">
        <div className="auth-account-panel">
          <h1>We couldn’t load your account</h1>
          <a className="auth-account-retry" href="/profile">Try again</a>
        </div>
      </section>
    );
  }

  const { user } = session;
  return (
    <section className="auth-account frame" aria-labelledby="account-heading">
      <div className="auth-account-panel">
        {welcome === "1" && <RegistrationNotice />}
        <AccountAvatar user={user} />
        <h1 id="account-heading">Your account</h1>
        <AccountDetails user={user} />
        <SignOutButton className="auth-provider" />
      </div>
    </section>
  );
}
