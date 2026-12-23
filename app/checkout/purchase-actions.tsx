import { ArrowRight, ShoppingCart } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { getAccount } from "../../lib/auth-server";
import { loginHref } from "../../lib/auth-return";
import { AddToCart } from "./cart-controls";
import "./checkout.css";

export async function PurchaseActions({ id }: { id: string }) {
  const session = await getAccount((await headers()).get("cookie"));
  const checkout = `/checkout?product=${id}`;
  if (session.status === "unavailable") return <p className="checkout-feedback checkout-error">Purchasing is temporarily unavailable. Try again shortly.</p>;
  if (session.status === "forbidden" || (session.status === "signed-in" && session.user.role !== "buyer")) {
    return <p className="checkout-feedback">Purchasing is available to Buyer accounts.</p>;
  }
  return (
    <div className="purchase-actions">
      <Link className="checkout-primary" href={session.status === "guest" ? loginHref(checkout) : checkout}>Buy now <ArrowRight size={18} aria-hidden="true" /></Link>
      {session.status === "guest" ? <Link className="checkout-secondary" href={loginHref(`/products/${id}`)}><ShoppingCart size={18} aria-hidden="true" /> Add to cart</Link> : <AddToCart id={id} />}
    </div>
  );
}
