import type { Stock } from "@/lib/types";

export function StockIndicator({ stock }: { stock: Stock }) {
  const { label, tone } = !stock.inStock
    ? { label: "Out of stock", tone: "text-danger" }
    : stock.lowStock
      ? { label: `Only ${stock.stock} left in stock`, tone: "text-warning" }
      : { label: `In stock (${stock.stock} available)`, tone: "text-success" };

  return (
    <p
      role="status"
      data-testid="stock-indicator"
      className={`flex items-center gap-2 text-sm font-medium ${tone}`}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {label}
    </p>
  );
}
