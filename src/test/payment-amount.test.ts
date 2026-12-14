import { describe, expect, it } from "vitest";
import { amountCents, isAllowedReturnUrl, ringsInOrder } from "../../supabase/functions/_shared/payment-amount";
import { RING_PREORDER_PRICE } from "@/lib/pricing";

describe("payment request amount", () => {
  it("asks $199 for one ring", () => {
    expect(amountCents(1, RING_PREORDER_PRICE)).toBe(19900);
  });
  it("counts every ring across sizes and finishes", () => {
    const rings = ringsInOrder([
      { ring_size: "8", ring_color: "midnight", quantity: 2 },
      { ring_size: "10", ring_color: "rose", quantity: 1 },
    ]);
    expect(rings).toBe(3);
    expect(amountCents(rings, RING_PREORDER_PRICE)).toBe(59700);
  });
  it("returns customers only to this site", () => {
    expect(isAllowedReturnUrl("https://www.aionrings.com/pay/abc?session_id={CHECKOUT_SESSION_ID}")).toBe(true);
    expect(isAllowedReturnUrl("https://evil.example/pay/abc")).toBe(false);
    expect(isAllowedReturnUrl("https://aionrings.com.evil.example/pay")).toBe(false);
  });
});
