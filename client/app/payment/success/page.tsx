import type { Metadata } from "next";
import { PaymentResultPage } from "../payment-result";

export const metadata: Metadata = { title: "Payment status" };

export default function PaymentSuccess({ searchParams }: { searchParams: Promise<{ order?: string; session_id?: string }> }) {
  return <PaymentResultPage page="success" searchParams={searchParams} />;
}
