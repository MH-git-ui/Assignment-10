import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProductImage } from "../../components/product-image";
import { SignOutButton } from "../../components/sign-out-button";
import { getAccount } from "../../lib/auth-server";
import { RegistrationNotice } from "./registration-notice";
import "../(auth)/auth.css";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [requestHeaders, { welcome }] = await Promise.all([headers(), searchParams]);
  const session = await getAccount(requestHeaders.get("cookie"));
  if (session.status === "guest") redirect("/login");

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
  const role = { buyer: "Buyer", seller: "Seller", admin: "Admin" }[user.role ?? ""];

  return (
    <section className="auth-account frame" aria-labelledby="account-heading">
      <div className="auth-account-panel">
        {welcome === "1" && <RegistrationNotice />}
        <div className="auth-avatar"><ProductImage src={user.image ?? undefined} alt="Your profile photo" /></div>
        <h1 id="account-heading">Your account</h1>
        <dl>
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          {role && <div><dt>Role</dt><dd>{role}</dd></div>}
        </dl>
        <SignOutButton className="auth-provider" />
      </div>
    </section>
  );
}
