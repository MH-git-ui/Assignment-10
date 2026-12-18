import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { SignOutButton } from "../../components/sign-out-button";
import { getAccount } from "../../lib/auth-server";
import "../dashboard/dashboard.css";

export const metadata: Metadata = { title: "Unauthorized", robots: { index: false, follow: false } };

export default async function UnauthorizedPage() {
  const session = await getAccount((await headers()).get("cookie"));
  const blocked = session.status === "forbidden" && session.blocked;

  return (
    <section className="dashboard-message frame" aria-labelledby="unauthorized-heading">
      <ShieldAlert size={34} strokeWidth={1.6} aria-hidden="true" />
      <h1 id="unauthorized-heading">{blocked ? "Your account is blocked" : "Access denied"}</h1>
      <p>{blocked ? "Contact PixelMart support to restore access to your account." : "You don’t have permission to access this page."}</p>
      {session.status === "signed-in" && <Link className="dashboard-message-link" href="/dashboard">Go to my dashboard</Link>}
      {session.status === "guest" && <Link className="dashboard-message-link" href="/login">Log in</Link>}
      {session.status === "forbidden" && <SignOutButton className="dashboard-message-link" />}
      <Link className="dashboard-message-link" href="/">Back to home</Link>
    </section>
  );
}
