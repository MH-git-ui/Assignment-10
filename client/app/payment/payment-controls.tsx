"use client";

import { CreditCard } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cancelOrder, payOrder } from "./actions";

export function PayOrder({ id, total, active }: { id: string; total: string; active: boolean }) {
  const [state, action, pending] = useActionState(payOrder.bind(null, id), {});
  return (
    <form className="checkout-confirm" action={action}>
      {state.error && <p className="checkout-feedback checkout-error" role="alert">{state.error}</p>}
      {state.activeOrderId && <Link className="checkout-secondary" href={`/checkout?order=${state.activeOrderId}`}>View payment in progress</Link>}
      <Button unstyled className="checkout-primary" type="submit" disabled={pending}><CreditCard size={19} aria-hidden="true" /> {pending ? "Opening Stripe…" : active ? "Resume payment" : `Pay ${total}`}</Button>
    </form>
  );
}

export function CancelOrder({ id, attemptId }: { id: string; attemptId: string }) {
  const [state, action, pending] = useActionState(cancelOrder.bind(null, id, attemptId), {});
  function confirmCancel(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Cancel this payment attempt?")) event.preventDefault();
  }
  return (
    <form className="checkout-confirm" action={action} onSubmit={confirmCancel}>
      {state.error && <p className="checkout-feedback checkout-error" role="alert">{state.error}</p>}
      <Button unstyled type="submit" className="checkout-secondary" disabled={pending}>{pending ? "Cancelling…" : "Cancel payment"}</Button>
    </form>
  );
}
