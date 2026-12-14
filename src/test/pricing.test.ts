import { describe, expect, it } from "vitest";
import { RING_MSRP, RING_PERCENT_OFF, RING_PREORDER_PRICE, RING_SAVING, orderTotals } from "@/lib/pricing";

describe("aiOn Ring pricing", () => {
  it("is $349 planned retail and $199 on pre-order", () => {
    expect(RING_MSRP).toBe(349);
    expect(RING_PREORDER_PRICE).toBe(199);
  });
  it("saves $150, which is 43% off", () => {
    expect(RING_SAVING).toBe(150);
    expect(RING_PERCENT_OFF).toBe(43);
  });
  it("totals an order per ring", () => {
    expect(orderTotals(1)).toEqual({ rings: 1, retail: 349, total: 199, saving: 150 });
    expect(orderTotals(3)).toEqual({ rings: 3, retail: 1047, total: 597, saving: 450 });
    expect(orderTotals(0).total).toBe(0);
  });
});
