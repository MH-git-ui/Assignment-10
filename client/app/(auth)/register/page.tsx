import type { Metadata } from "next";
import { googleSignInEnabled } from "../../../lib/auth-server";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  return <AuthForm mode="register" googleEnabled={await googleSignInEnabled()} />;
}
