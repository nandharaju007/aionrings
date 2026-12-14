// Copy of src/lib/pricing.ts for emails; keep the two numbers the same in both files.
// MSRP is the planned retail price, not a price the ring was sold at before.
export const RING_MSRP = 349;
export const RING_PREORDER_PRICE = 199;
export const RING_SAVING = RING_MSRP - RING_PREORDER_PRICE;
export const RING_PERCENT_OFF = Math.round((RING_SAVING / RING_MSRP) * 100);
