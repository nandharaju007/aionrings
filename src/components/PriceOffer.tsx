import { useRingPricing } from "@/hooks/use-ring-pricing";
import { usd } from "@/lib/pricing";

type Props = {
  /** "hero": a compact line beside the main buttons. "feature": the large centred offer. */
  variant?: "hero" | "feature";
  className?: string;
};

/** The pre-order offer: the planned retail price struck through beside the pre-order price. */
export function PriceOffer({ variant = "feature", className = "" }: Props) {
  const { preorder: RING_PREORDER_PRICE, msrp: RING_MSRP, isPending, isError } = useRingPricing();
  const RING_SAVING = Math.round((RING_MSRP - RING_PREORDER_PRICE) * 100) / 100;
  const RING_PERCENT_OFF = Math.round(RING_SAVING / RING_MSRP * 100);
  if (isPending) return <p className={className} aria-busy="true">Loading ring price…</p>;
  if (isError) return <p className={className}>Ring pricing is temporarily unavailable.</p>;
  const hero = variant === "hero";
  return (
    <div data-testid="price-offer" className={className}>
      <p className={`font-medium uppercase text-primary ${hero ? "text-[10px] tracking-[0.28em] sm:text-[11px]" : "text-[11px] tracking-[0.32em]"}`}>
        Exclusive pre-order price
      </p>
      <div className={`mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-2 ${hero ? "justify-center lg:justify-start" : "justify-center"}`}>
        <span className={`font-light leading-none tracking-tight text-ink ${hero ? "text-4xl sm:text-5xl" : "text-6xl md:text-7xl"}`}>
          {usd(RING_PREORDER_PRICE)}
        </span>
        <span className={`font-light text-ink-soft ${hero ? "text-lg" : "text-2xl"}`}>
          <span className="sr-only">Planned retail price </span>
          <s className="decoration-ink-soft/70 decoration-1">{usd(RING_MSRP)}</s>
        </span>
        <span className={`inline-flex items-center self-center rounded-full bg-primary px-3 py-1 font-semibold uppercase tracking-[0.12em] text-primary-foreground ${hero ? "text-[11px]" : "text-xs"}`}>
          {RING_PERCENT_OFF}% off · Save {usd(RING_SAVING)}
        </span>
      </div>
      {!hero && (
        <p className="mt-4 text-xs text-ink-soft">
          Planned retail price {usd(RING_MSRP)}. Pre-order price is per ring, before taxes and shipping.
        </p>
      )}
    </div>
  );
}
