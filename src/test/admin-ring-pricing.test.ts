import { describe, expect, it } from 'vitest';
import { DEFAULT_RING_PRICES, matchesDisplayedPrice, priceOffer, quotedUnitCents, savedOrderId, validRingPrices } from '../../supabase/functions/_shared/ring-price-rules';
import { amountCents } from '../../supabase/functions/_shared/payment-amount';
import { orderTotals } from '@/lib/pricing';
describe('Admin website ring pricing', () => {
  it('starts with the owner\'s $199 and $349 prices', () => expect(DEFAULT_RING_PRICES).toEqual({ preorder_cents: 19900, msrp_cents: 34900 }));
  it('derives savings from changed prices', () => expect(priceOffer({ preorder_cents: 24900, msrp_cents: 39900 })).toEqual({ saving_cents: 15000, percent_off: 38 }));
  it('rejects invalid and inverted prices', () => {
    for (const preorder_cents of [0, -1, NaN, 19900.5]) expect(validRingPrices({ preorder_cents, msrp_cents: 34900 })).toBe(false);
    expect(validRingPrices({ preorder_cents: 39900, msrp_cents: 34900 })).toBe(false);
    expect(validRingPrices({ preorder_cents: 10000001, msrp_cents: 10000001 })).toBe(false);
    expect(validRingPrices({ preorder_cents: 24999, msrp_cents: 34900 })).toBe(true);
  });
  it('retains a previous reservation quote after the current price changes', () => {
    const quote = { preorder_cents: 19900, msrp_cents: 34900 };
    expect(quotedUnitCents(quote) * 2).toBe(39800);
    expect(quotedUnitCents(null)).toBe(19900);
    expect(quotedUnitCents({ preorder_cents: 24999, msrp_cents: 39900 }) * 2).toBe(49998);
  });
  it('uses cents without floating point errors for checkout and summaries', () => {
    expect(amountCents(3, 249.99)).toBe(74997);
    expect(orderTotals(3, 249.99, 399)).toEqual({ rings: 3, retail: 1197, total: 749.97, saving: 447.03 });
  });
  it('requires a customer to review changed prices before submitting', () => {
    const prices = { preorder_cents: 24999, msrp_cents: 39900 };
    expect(matchesDisplayedPrice({ quoted_preorder_cents: 19900, quoted_msrp_cents: 34900 }, prices)).toBe(false);
    expect(matchesDisplayedPrice({ quoted_preorder_cents: 24999, quoted_msrp_cents: 39900 }, prices)).toBe(true);
    expect(matchesDisplayedPrice({}, prices)).toBe(true);
  });
  it('records the Azure identifier Admin uses rather than a display number', () => {
    expect(savedOrderId({ order: { _id: 'order_123', orderNumber: 'AION-456' } })).toBe('order_123');
    expect(savedOrderId({ data: { _id: 'order_123' } })).toBe('order_123');
    expect(savedOrderId({ orderId: 'order_123' })).toBe('order_123');
    expect(savedOrderId({ message: 'saved' })).toBeNull();
  });
});
