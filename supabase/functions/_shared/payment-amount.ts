// Pure rules for a reservation's payment request. No imports, so the website's tests can load it.
export type RequestItem = { ring_size: string; ring_color: string; quantity: number };

/** How many rings a reservation holds across all its lines. */
export function ringsInOrder(items: RequestItem[]): number {
  return items.reduce((n, i) => n + (Number.isInteger(i.quantity) && i.quantity > 0 ? i.quantity : 0), 0);
}

/** What the customer is asked to pay, in cents, before tax: rings x the per-ring price in dollars. */
export function amountCents(rings: number, pricePerRing: number): number {
  return rings * Math.round(pricePerRing * 100);
}

/** Only pages of this site may be used as the page Stripe returns the customer to. */
export function isAllowedReturnUrl(value: string): boolean {
  try {
    const u = new URL(value);
    const h = u.hostname;
    if (h === "localhost") return true;
    if (u.protocol !== "https:") return false;
    return h === "aionrings.com" || h === "www.aionrings.com" || h === "aionrings.lovable.app" ||
      /^(id-preview--)?6364f665-74ae-471d-8587-02f7c43239af\.(lovable\.app|lovableproject\.com)$/.test(h);
  } catch {
    return false;
  }
}
