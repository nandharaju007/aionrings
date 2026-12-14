/**
 * Default price and pure calculations; live website prices come from useRingPricing.
 * MSRP is the planned retail price; it is not a price the ring was sold at before.
 * The saving and the percentage are worked out from the two prices so they cannot drift.
 * Existing reservations retain their server-saved quote.
 */
export const RING_MSRP = 349;
export const RING_PREORDER_PRICE = 199;
export const RING_SAVING = RING_MSRP - RING_PREORDER_PRICE;
export const RING_PERCENT_OFF = Math.round((RING_SAVING / RING_MSRP) * 100);

export const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** Totals for an order of `rings` rings, before taxes and shipping. */
export function orderTotals(rings: number, preorder = RING_PREORDER_PRICE, msrp = RING_MSRP) {
  const qty = Math.max(0, Math.floor(rings) || 0);
  return {
    rings: qty,
    retail: qty * msrp,
    total: Math.round(qty * preorder * 100) / 100,
    saving: Math.round(qty * (msrp - preorder) * 100) / 100,
  };
}
