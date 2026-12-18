const productPath = /^\/products\/[a-f\d]{24}$/i;
const checkoutSelection = /^\/checkout\?(?:product|order)=[a-f\d]{24}$/i;

export function readAuthReturnTo(value: unknown) {
  if (typeof value !== "string") return undefined;
  if (["/become-a-seller", "/cart", "/checkout"].includes(value) || productPath.test(value) || checkoutSelection.test(value)) return value;
  return undefined;
}

export function loginHref(destination: string) {
  return `/login?next=${encodeURIComponent(destination)}`;
}
