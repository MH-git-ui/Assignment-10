import type { Metadata } from "next";
import { PaymentResultPage } from "../payment-result";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function PaymentCancelled({ searchParams }: { searchParams: Promise<{ order?: string; attempt?: string }> }) {
  return <PaymentResultPage page="cancelled" searchParams={searchParams} />;
}
