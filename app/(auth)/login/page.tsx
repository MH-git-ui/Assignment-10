import type { Metadata } from "next";
import { googleSignInEnabled } from "../../../lib/auth-server";
import { AuthForm } from "../auth-form";
import { readAuthReturnTo } from "../../../lib/auth-return";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ google?: string; next?: string }> }) {
  const [{ google, next }, googleEnabled] = await Promise.all([searchParams, googleSignInEnabled()]);
  return <AuthForm mode="login" googleEnabled={googleEnabled} googleError={google === "error"} returnTo={readAuthReturnTo(next)} />;
}
