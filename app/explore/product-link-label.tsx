"use client";

import { ArrowRight } from "lucide-react";
import { useLinkStatus } from "next/link";

export function ProductLinkLabel() {
  const { pending } = useLinkStatus();
  return <span aria-live="polite">{pending ? "Loading…" : "View details"} <ArrowRight aria-hidden="true" size={16} /></span>;
}
