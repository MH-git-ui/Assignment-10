"use client";

import { CheckCircle2, X } from "lucide-react";
import { useEffect, useState } from "react";

export function RegistrationNotice() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("welcome");
    window.history.replaceState(null, "", url);
    const timer = window.setTimeout(() => setVisible(false), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <div className="auth-success" role="status">
      <CheckCircle2 size={20} aria-hidden="true" />
      <span>Account created. You’re signed in.</span>
      <button type="button" aria-label="Dismiss registration confirmation" onClick={() => setVisible(false)}><X size={18} aria-hidden="true" /></button>
    </div>
  );
}
