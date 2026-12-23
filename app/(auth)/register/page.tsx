import type { Metadata } from "next";
import { googleSignInEnabled } from "../../../lib/auth-server";
import { AuthForm } from "../auth-form";
import { readAuthReturnTo } from "../../../lib/auth-return";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, googleEnabled] = await Promise.all([searchParams, googleSignInEnabled()]);
  return <AuthForm mode="register" googleEnabled={googleEnabled} returnTo={readAuthReturnTo(next)} />;
}
