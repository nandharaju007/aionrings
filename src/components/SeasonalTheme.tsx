import type { CSSProperties } from "react";
import { SEASONAL_THEME } from "@/lib/seasonal-theme";

// Deterministic and lightweight: no canvas, extra assets, timers or random rendering.
const SPARKLES = [
  [8, 18, 0, 3], [22, 10, 2, 2], [38, 24, 4, 3],
  [52, 12, 1, 2], [67, 8, 5, 3], [91, 22, 3, 2],
  [6, 72, 6, 2], [32, 82, 2, 3], [58, 76, 4, 2], [94, 68, 1, 3],
];

export function SeasonalAnnouncement() {
  if (!SEASONAL_THEME.enabled) return null;
  return (
    <div className="seasonal-announcement flex h-8 items-center justify-center px-3 text-center text-[10px] font-medium tracking-[0.025em] sm:text-xs">
      <p className="relative z-10">{SEASONAL_THEME.announcement}</p>
    </div>
  );
}

export function SeasonalHeroLabel() {
  if (!SEASONAL_THEME.enabled) return null;
  return (
    <p className="seasonal-label mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] sm:text-[11px]">
      <span aria-hidden="true" className="text-xs">✦</span>
      {SEASONAL_THEME.heroLabel}
    </p>
  );
}

export function SeasonalHeroAtmosphere({ active }: { active: boolean }) {
  if (!SEASONAL_THEME.enabled) return null;
  return (
    <div aria-hidden="true" className="seasonal-atmosphere pointer-events-none absolute inset-0 overflow-hidden" data-active={active}>
      <div className="seasonal-glow absolute inset-0" />
      {SPARKLES.map(([left, top, delay, size], i) => (
        <span key={i} className="seasonal-sparkle absolute" style={{
          left: `${left}%`, top: `${top}%`, width: size, height: size,
          "--sparkle-delay": `${delay}s`,
        } as CSSProperties} />
      ))}
    </div>
  );
}