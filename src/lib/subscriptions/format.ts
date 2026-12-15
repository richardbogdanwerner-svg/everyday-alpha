/** Formats a USD plan price. Safe to import from client components. */
export function formatPrice(amount: number | null): string {
  if (amount === null) return "Custom";
  if (amount === 0) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
