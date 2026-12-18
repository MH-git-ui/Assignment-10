import type { Metadata } from "next";
import { googleSignInEnabled } from "../../../lib/auth-server";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const [{ google }, googleEnabled] = await Promise.all([searchParams, googleSignInEnabled()]);
  return <AuthForm mode="login" googleEnabled={googleEnabled} googleError={google === "error"} />;
}
