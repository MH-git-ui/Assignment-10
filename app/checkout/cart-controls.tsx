"use client";

import { ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { addCartProduct, prepareCheckout, removeCartProduct } from "./actions";

export function AddToCart({ id }: { id: string }) {
  const [state, action, pending] = useActionState(addCartProduct.bind(null, id), {});
  return (
    <form className="purchase-add" action={action}>
      <Button unstyled className="checkout-secondary" type="submit" disabled={pending}><ShoppingCart size={18} aria-hidden="true" />{pending ? "Adding…" : "Add to cart"}</Button>
      {state.error && <p className="checkout-feedback checkout-error" role="alert">{state.error}</p>}
      {state.success && <p className="checkout-feedback checkout-success" role="status">{state.success} <Link href="/cart">View cart</Link></p>}
    </form>
  );
}

export function RemoveFromCart({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState(removeCartProduct.bind(null, id), {});
  return (
    <form action={action}>
      <Button unstyled className="checkout-remove" type="submit" aria-label={`Remove ${name}`} disabled={pending}><Trash2 size={16} aria-hidden="true" />{pending ? "Removing…" : "Remove"}</Button>
      {state.error && <p className="checkout-feedback checkout-error" role="alert">{state.error}</p>}
    </form>
  );
}

export function PrepareOrder({ quote, productId }: { quote: string; productId?: string }) {
  const [state, action, pending] = useActionState(prepareCheckout.bind(null, quote, productId), {});
  return (
    <form className="checkout-confirm" action={action}>
      {state.error && <p className="checkout-feedback checkout-error" role="alert">{state.error}</p>}
      <Button unstyled className="checkout-primary" type="submit" disabled={pending}>{pending ? "Preparing order…" : "Create order"}</Button>
    </form>
  );
}
