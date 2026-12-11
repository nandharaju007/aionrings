/**
 * Which product display the homepage top section shows.
 * "holiday-gift": the seasonal gift box reveal and gifting line.
 * "standard": the hand wearing the ring with sample readings, with no seasonal wording.
 * "ecosystem": the hand photo above the three connected layers (signals, scores, insights).
 * Change this one value to switch.
 */
export type HeroDisplay = "holiday-gift" | "standard" | "ecosystem";
export const HERO_DISPLAY: HeroDisplay = "ecosystem";
