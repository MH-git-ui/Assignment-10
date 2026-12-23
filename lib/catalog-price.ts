export function createPriceFormatter(orderCurrency?: string) {
  const currency = orderCurrency ?? (process.env.PIXELMART_CURRENCY?.trim().toUpperCase() || "USD");
  const money = new Intl.NumberFormat("en", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency) ? currency : "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (minorUnits: number) => money.format(minorUnits / 100);
}
