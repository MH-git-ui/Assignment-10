"use client";

import { CircleAlert, RotateCw } from "lucide-react";
import { useTransition } from "react";
import { RouteState } from "./route-state";

export function RouteRecovery({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <RouteState title="Something went wrong" description="Try loading this page again." icon={<CircleAlert size={30} />}>
      <button className="route-state-button" type="button" disabled={pending} aria-busy={pending} onClick={() => startTransition(retry)}>
        <RotateCw size={16} aria-hidden="true" />
        {pending ? "Trying again…" : "Try again"}
      </button>
      <a className="route-state-link" href="/">Back to home</a>
    </RouteState>
  );
}
