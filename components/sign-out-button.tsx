"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client";
import { Button } from "./ui/button";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) setFailed(true);
      else router.replace("/");
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button unstyled className={className} type="button" onClick={signOut} disabled={pending}>{pending ? "Signing out…" : "Sign out"}</Button>
      {failed && <span className="sign-out-error" role="alert">Couldn’t sign out. Try again.</span>}
    </>
  );
}
