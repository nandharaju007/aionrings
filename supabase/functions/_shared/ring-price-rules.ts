// Pure, integer-cent price rules shared with frontend regression tests.
export type RingPrices = { preorder_cents: number; msrp_cents: number; updated_at?: string };
export const DEFAULT_RING_PRICES: RingPrices = { preorder_cents: 19900, msrp_cents: 34900 };
export function validRingPrices(value: RingPrices): boolean {
  return Number.isInteger(value.preorder_cents) && Number.isInteger(value.msrp_cents) &&
    value.preorder_cents > 0 && value.msrp_cents >= value.preorder_cents && value.msrp_cents <= 10000000;
}
export function priceOffer(prices: RingPrices) {
  const saving = prices.msrp_cents - prices.preorder_cents;
  return { saving_cents: saving, percent_off: Math.round(saving / prices.msrp_cents * 100) };
}
export function quotedUnitCents(quote: RingPrices | null): number {
  // Pre-existing reservations were promised $199; never silently reprice them.
  return (quote ?? DEFAULT_RING_PRICES).preorder_cents;
}
export function savedOrderId(saved: unknown): string | null {
  if (!saved || typeof saved !== 'object') return null;
  const record = saved as Record<string, unknown>;
  // Azure Admin identifies orders by _id; human-readable order numbers are not that key.
  for (const key of ['_id', 'id', 'orderId', 'order_id']) {
    const value = record[key];
    if ((typeof value === 'string' || typeof value === 'number') && /^[a-zA-Z0-9_-]{1,64}$/.test(String(value))) return String(value);
  }
  for (const key of ['order', 'data', 'reservation', 'webOrder']) {
    const result = savedOrderId(record[key]);
    if (result) return result;
  }
  return null;
}

/** Legacy clients omit quotes; current clients must review any changed price before saving. */
export function matchesDisplayedPrice(body: Record<string, unknown>, prices: RingPrices): boolean {
  return body.quoted_preorder_cents === undefined ||
    (body.quoted_preorder_cents === prices.preorder_cents && body.quoted_msrp_cents === prices.msrp_cents);
}
