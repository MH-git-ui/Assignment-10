"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "../../lib/auth-client";

function errorMessage(error: { message?: string; status?: number }) {
  if (error.status === 429) return "Too many attempts. Wait a moment and try again.";
  if (error.status && error.status >= 500) return "Authentication is temporarily unavailable. Try again in a moment.";
  return error.message || "We couldn’t complete your request. Try again.";
}

export function AuthForm({ mode, googleEnabled, googleError, returnTo }: { mode: "login" | "register"; googleEnabled: boolean; googleError?: boolean; returnTo?: string }) {
  const router = useRouter();
  const registering = mode === "register";
  const [pending, setPending] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState(googleError ? "Google sign-in didn’t finish. Try again." : "");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const name = String(fields.get("name") ?? "").trim();
    const image = String(fields.get("image") ?? "").trim();
    setError("");

    if (registering && (!name || !/[A-Z]/.test(password) || !/[a-z]/.test(password))) {
      setError(!name ? "Enter your name." : "Use at least one uppercase and one lowercase letter in your password.");
      return;
    }

    setPending("email");
    try {
      const result = registering
        ? await authClient.signUp.email({ name, email, password, image })
        : await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(errorMessage(result.error));
        setPending(null);
        return;
      }
      const destination = returnTo ?? "/dashboard";
      router.replace(registering ? `${destination}${destination.includes("?") ? "&" : "?"}welcome=1` : destination);
    } catch {
      setError("Authentication is temporarily unavailable. Try again in a moment.");
      setPending(null);
    }
  }

  async function signInWithGoogle() {
    if (pending) return;
    setPending("google");
    setError("");
    try {
      const { error: providerError } = await authClient.signIn.social({ provider: "google", callbackURL: returnTo ?? "/dashboard", errorCallbackURL: `/login?google=error${returnTo ? `&next=${encodeURIComponent(returnTo)}` : ""}` });
      if (providerError) {
        setError(errorMessage(providerError));
        setPending(null);
      }
    } catch {
      setError("Google sign-in couldn’t start. Try again in a moment.");
      setPending(null);
    }
  }

  return (
    <>
      <h1>{registering ? "Create an account" : "Log in"}</h1>
      <form className="auth-form" method="post" onSubmit={submit} aria-busy={pending !== null}>
        {registering && <label className="auth-field">Name<Input unstyled name="name" autoComplete="name" required maxLength={80} /></label>}
        <label className="auth-field">Email<Input unstyled name="email" type="email" autoComplete="email" required /></label>
        {registering && (
          <label className="auth-field">
            Profile photo URL
            <Input unstyled name="image" type="url" autoComplete="url" placeholder="https://example.com/photo.jpg" required maxLength={2048} />
          </label>
        )}
        <div className="auth-field">
          <label htmlFor="auth-password">Password</label>
          <div className="auth-password">
            <Input unstyled id="auth-password" name="password" type={showPassword ? "text" : "password"} autoComplete={registering ? "new-password" : "current-password"} required minLength={registering ? 6 : undefined} maxLength={128} aria-describedby={registering ? "password-rules" : undefined} />
            <Button unstyled type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff aria-hidden="true" size={19} /> : <Eye aria-hidden="true" size={19} />}
            </Button>
          </div>
          {registering && <small id="password-rules">At least 6 characters, with uppercase and lowercase letters.</small>}
        </div>
        {error && <p className="auth-feedback" role="alert">{error}</p>}
        <Button unstyled className="auth-primary" type="submit" disabled={pending !== null}>
          {pending === "email" ? (registering ? "Creating account…" : "Logging in…") : (registering ? "Create account" : "Log in")}
        </Button>
        {googleEnabled && (
          <Button unstyled className="auth-provider" type="button" onClick={signInWithGoogle} disabled={pending !== null}>
            {pending === "google" ? "Connecting to Google…" : "Continue with Google"}
          </Button>
        )}
      </form>
      <p className="auth-switch">
        {registering ? "Already have an account? " : "New to PixelMart? "}
        <Link href={`${registering ? "/login" : "/register"}${returnTo ? `?next=${encodeURIComponent(returnTo)}` : ""}`}>{registering ? "Log in" : "Create an account"}</Link>
      </p>
    </>
  );
}
