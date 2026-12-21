"use client";

import { RouteRecovery } from "../components/route-recovery";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <RouteRecovery retry={retry} />;
}
