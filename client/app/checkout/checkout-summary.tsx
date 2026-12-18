import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductImage } from "../../components/product-image";
import { createPriceFormatter } from "../../lib/catalog-price";
import type { CheckoutItem, CheckoutTotals } from "../../lib/buyer-checkout";
import { RemoveFromCart } from "./cart-controls";

export function CheckoutItems({ items, currency, removable = false }: { items: CheckoutItem[]; currency: string; removable?: boolean }) {
  const money = createPriceFormatter(currency);
  return (
    <ul className="checkout-items" aria-label="Selected products">
      {items.map((item) => (
        <li className="checkout-item" key={item.productId}>
          <div className="checkout-thumbnail"><ProductImage src={item.thumbnailUrl} alt="" /></div>
          <div className="checkout-item-info">
            {item.unavailableReason === null ? <>
              <Link href={`/products/${item.productId}`} className="checkout-item-title">{item.name}</Link>
              <span>by {item.seller.displayName}</span>
              <span>Digital product · Quantity 1</span>
            </> : <>
              <strong>{item.name}</strong>
              <span className="checkout-unavailable">{item.unavailableReason}</span>
            </>}
            {removable && <RemoveFromCart id={item.productId} name={item.name} />}
          </div>
          {item.unavailableReason === null && <div className="checkout-item-price">
            <strong>{item.totalInMinorUnits === 0 ? "Free" : money(item.totalInMinorUnits)}</strong>
            {item.discountInMinorUnits > 0 && <del>{money(item.priceInMinorUnits)}</del>}
          </div>}
        </li>
      ))}
    </ul>
  );
}

export function OrderSummary({ totals, currency, children }: { totals: CheckoutTotals | null; currency: string; children?: ReactNode }) {
  const money = createPriceFormatter(currency);
  return (
    <aside className="checkout-panel checkout-summary" aria-labelledby="summary-heading">
      <h2 id="summary-heading">Order summary</h2>
      {totals ? <dl className="checkout-totals">
        <div><dt>Subtotal</dt><dd>{money(totals.subtotalInMinorUnits)}</dd></div>
        <div><dt>Discount</dt><dd>{totals.discountInMinorUnits > 0 ? "−" : ""}{money(totals.discountInMinorUnits)}</dd></div>
        <div className="checkout-final"><dt>Final amount</dt><dd>{money(totals.totalInMinorUnits)} <small>{currency}</small></dd></div>
      </dl> : <p className="checkout-feedback checkout-error" role="alert">The order total is too large. Remove products and try again.</p>}
      {children}
    </aside>
  );
}

export function EmptyCart() {
  return <section className="checkout-panel checkout-empty"><ShoppingBag size={36} strokeWidth={1.5} aria-hidden="true" /><h2>Your cart is empty</h2><p>Explore digital products from independent creators.</p><Link className="checkout-primary" href="/explore">Explore products</Link></section>;
}
