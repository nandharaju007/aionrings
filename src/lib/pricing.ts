/**
 * The one place the public price of the aiOn Ring is set.
 * MSRP is the planned retail price; it is not a price the ring was sold at before.
 * The saving and the percentage are worked out from the two prices so they cannot drift.
 * Keep supabase/functions/_shared/pricing.ts on the same two numbers (emails read that copy).
 */
export const RING_MSRP = 349;
export const RING_PREORDER_PRICE = 199;
export const RING_SAVING = RING_MSRP - RING_PREORDER_PRICE;
export const RING_PERCENT_OFF = Math.round((RING_SAVING / RING_MSRP) * 100);

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Totals for an order of `rings` rings, before taxes and shipping. */
export function orderTotals(rings: number) {
  const qty = Math.max(0, Math.floor(rings) || 0);
  return {
    rings: qty,
    retail: qty * RING_MSRP,
    total: qty * RING_PREORDER_PRICE,
    saving: qty * RING_SAVING,
  };
}
