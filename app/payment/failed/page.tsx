import type { Metadata } from "next";
import { PaymentResultPage } from "../payment-result";

export const metadata: Metadata = { title: "Payment failed" };

export default function PaymentFailed({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  return <PaymentResultPage page="failed" searchParams={searchParams} />;
}
