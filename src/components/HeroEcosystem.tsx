import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  Activity, Apple, BatteryCharging, Bell, BedDouble, CalendarDays, ChevronRight, Droplets, Dumbbell,
  FileHeart, Flame, Flower2, Footprints, Gauge, Heart, Hourglass, Lightbulb, Moon, Sparkles, Sunrise,
  Sunset, Target, Thermometer, Waves, Wind, type LucideIcon,
} from "lucide-react";

const BLUE = "#1878E0";
const PURPLE = "#6D28D9";
const GRADIENT = `linear-gradient(120deg, ${BLUE}, ${PURPLE})`;

type Wave = "pulse" | "wave" | "trend";
export type Signal = { short: string; name: string; value: string; benefit: string; tint: string; note?: string; icon: LucideIcon; wave: Wave; soon?: boolean };

/** Sensing layer: what the ring tracks. Values are samples. */
export const SIGNALS: Signal[] = [
  { short: "Heart rate", name: "Heart Rate", benefit: "See how your heart responds to rest, movement and everyday moments.", tint: "#C2557A", value: "62 bpm", icon: Heart, wave: "pulse" },
  { short: "Blood oxygen", name: "Blood Oxygen (SpO₂)", benefit: "Follow your blood oxygen trends over time.", tint: "#1E9BD7", value: "98%", icon: Droplets, wave: "wave" },
  { short: "Sleep", name: "Sleep", benefit: "Understand your nights, so your days feel better.", tint: "#4F5BD5", value: "7h 40m", icon: Moon, wave: "wave" },
  { short: "Skin temp", name: "Skin Temperature", benefit: "Notice shifts from your own baseline.", tint: "#C98545", value: "36.7°", icon: Thermometer, wave: "trend" },
  { short: "Steps", name: "Steps and Activity", benefit: "See how much you move, every day.", tint: "#17998F", value: "8,240", icon: Footprints, wave: "trend" },
  { short: "ECG", name: "ECG on Demand", benefit: "A Rhythm Check, taken whenever you choose.", tint: "#1878E0", value: "On demand", note: "Rhythm Check, taken whenever you choose.", icon: Activity, wave: "pulse" },
  { short: "Blood pressure", name: "Blood Pressure Trends", benefit: "Follow your trends over time. Estimates; requires calibration with a cuff reading.", tint: "#7A4FD6", value: "Trends", note: "Estimates; requires calibration with a cuff reading.", icon: Gauge, wave: "trend" },
  { short: "Cycle", name: "Cycle Tracking", benefit: "Cycle tracking with women's health insights.", tint: "#B05FB4", value: "Insights", note: "With women's health insights.", icon: Flower2, wave: "wave" },
  { short: "HRV", name: "Heart Rate Variability (HRV)", benefit: "Coming soon. Not available yet.", tint: "#7C8798", value: "Coming soon", note: "Not available yet.", icon: Waves, wave: "wave", soon: true },
];

/** Intelligence layer: the four scores. Numbers are samples. */
export const SCORES = [
  { name: "Vitality", value: "84", fill: 0.84, note: "Understand your overall daily wellness.", icon: Sparkles },
  { name: "Recovery", value: "78", fill: 0.78, note: "Understand your body's readiness and recovery.", icon: BatteryCharging },
  { name: "Stress", value: "32", fill: 0.32, note: "Gain insights into your stress patterns.", icon: Wind },
  { name: "Health Age", value: "34", fill: 0.62, note: "Explore your estimated wellness age. An estimate, not a clinical assessment.", icon: Hourglass },
];

/** Experience layer: insight features in the app. Messages are samples. */
export const FEATURES: { name: string; sample: string; icon: LucideIcon }[] = [
  { name: "Today's Insight", sample: "Recovery is trending up, so your body is ready for more today.", icon: Lightbulb },
  { name: "This Week", sample: "Sleep quality improved 12% this week.", icon: CalendarDays },
  { name: "Morning Briefing", sample: "Good morning. You slept 7h 40m and woke up well rested.", icon: Sunrise },
  { name: "Evening Reflection", sample: "A balanced day. Winding down a little earlier keeps your rhythm.", icon: Sunset },
  { name: "Sleep Insights", sample: "Your most restful nights followed earlier bedtimes.", icon: BedDouble },
  { name: "ECG Wellness Report", sample: "Your latest Rhythm Check is saved and ready to review.", icon: FileHeart },
  { name: "Nutrition Insights", sample: "Protein was on target three days running.", icon: Apple },
  { name: "Workout Insights", sample: "Your pace held steady across today's walk.", icon: Dumbbell },
  { name: "Quests", sample: "Today's quest: a 10-minute walk after lunch.", icon: Target },
  { name: "XP and Streaks", sample: "5-day streak. 120 XP earned this week.", icon: Flame },
  { name: "Notifications", sample: "A gentle nudge: time to stand and stretch.", icon: Bell },
];

const STAGES = [
  { id: "sensing", label: "Sensing", sub: "What aiOn tracks", count: SIGNALS.length },
  { id: "intelligence", label: "Intelligence", sub: "The four scores", count: SCORES.length },
  { id: "experience", label: "Experience", sub: "Insights and guidance", count: FEATURES.length },
] as const;

const FLOW = ["Your body", "Signals", "aiOn intelligence", "Scores", "Insights", "Better habits"];
const TICK_MS = 2200;
const TICKS_PER_STAGE = 4;

const WAVE_PATHS: Record<Wave, string> = {
  pulse: "M0 14 H18 l4 -3 l4 3 h6 l3 -11 l4 20 l3 -9 h10 l4 -3 l4 3 H78 l3 -11 l4 20 l3 -9 H120",
  wave: "M0 14 C10 2, 20 2, 30 14 S50 26, 60 14 S80 2, 90 14 S110 26, 120 14",
  trend: "M0 22 L16 18 L30 20 L46 12 L60 14 L76 8 L92 10 L106 4 L120 6",
};

function WaveLine({ kind, id, still }: { kind: Wave; id: string; still: boolean }) {
  return (
    <svg viewBox="0 0 120 28" className="h-7 w-14 shrink-0 sm:w-28" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0%" stopColor={BLUE} />
          <stop offset="100%" stopColor={PURPLE} />
        </linearGradient>
      </defs>
      <motion.path
        d={WAVE_PATHS[kind]}
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={still ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
    </svg>
  );
}

function ScoreRing({ fill, value, active, still }: { fill: number; value: string; active: boolean; still: boolean }) {
  return (
    <span className="relative inline-flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="heroScoreRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00A9E0" />
            <stop offset="55%" stopColor={BLUE} />
            <stop offset="100%" stopColor={PURPLE} />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(24,120,224,0.12)" strokeWidth="4" />
        <motion.circle
          cx="32" cy="32" r="27" fill="none" stroke="url(#heroScoreRing)" strokeWidth={active ? 5 : 4} strokeLinecap="round"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: fill }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="text-lg font-light text-ink sm:text-xl" style={{ fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </span>
  );
}

/** Detail line under a layer: the item the visitor (or the rotation) picked. */
function Detail({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="mt-3 min-h-[3.25rem] rounded-2xl bg-canvas-alt/80 px-3 py-2 sm:px-4" aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={k} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="flex items-center gap-3">
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const tileBase =
  "group flex min-h-[44px] items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] focus-visible:ring-offset-1";
const tileOn = "border-[#1878E0]/40 bg-white shadow-[0_6px_18px_-10px_rgba(24,120,224,0.55)]";
const tileOff = "border-transparent bg-white/50 hover:bg-white";

/**
 * The three connected layers under the homepage photo:
 * Sensing (signals) -> Intelligence (scores) -> Experience (insights).
 * Rotates on its own until the visitor picks something; still under reduced motion.
 */
export function HeroEcosystem() {
  const reduced = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [s, setS] = useState({ stage: 0, item: 0, ticks: 0 });

  useEffect(() => {
    if (!auto || paused || reduced || !inView) return;
    const t = window.setInterval(() => {
      setS((p) =>
        p.ticks >= TICKS_PER_STAGE - 1
          ? { stage: (p.stage + 1) % STAGES.length, item: 0, ticks: 0 }
          : { stage: p.stage, item: (p.item + 1) % STAGES[p.stage].count, ticks: p.ticks + 1 },
      );
    }, TICK_MS);
    return () => window.clearInterval(t);
  }, [auto, paused, reduced, inView]);

  // keep the picked insight chip in view inside its own scroller, never scrolling the page
  useEffect(() => {
    if (s.stage !== 2) return;
    const box = chipsRef.current;
    const chip = box?.children[s.item] as HTMLElement | undefined;
    if (!box || !chip) return;
    box.scrollTo({ left: chip.offsetLeft - box.clientWidth / 2 + chip.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
  }, [s.stage, s.item, reduced]);

  const pickStage = (stage: number) => { setAuto(false); setS({ stage, item: 0, ticks: 0 }); };
  const pickItem = (item: number) => { setAuto(false); setS((p) => ({ ...p, item })); };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (s.stage + d + STAGES.length) % STAGES.length;
    pickStage(next);
    document.getElementById(`hero-eco-tab-${STAGES[next].id}`)?.focus();
  };

  const signal = SIGNALS[Math.min(s.item, SIGNALS.length - 1)];
  const score = SCORES[Math.min(s.item, SCORES.length - 1)];
  const feature = FEATURES[Math.min(s.item, FEATURES.length - 1)];
  const stage = STAGES[s.stage];

  return (
    <div
      ref={rootRef}
      data-testid="hero-ecosystem"
      data-stage={stage.id}
      className="relative rounded-[28px] border border-white/80 bg-white/75 p-3 shadow-[0_30px_70px_-35px_rgba(24,60,140,0.5)] ring-1 ring-black/5 backdrop-blur-xl sm:p-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* The story in one line: body -> signals -> intelligence -> scores -> insights -> habits */}
      <ol className="mb-3 hidden items-center justify-between gap-1 px-1 text-[10px] uppercase tracking-[0.14em] sm:flex" aria-label="How aiOn works">
        {FLOW.map((f, i) => {
          const on = Math.floor(i / 2) === s.stage;
          return (
            <li key={f} className="flex items-center gap-1">
              <span className={on ? "font-semibold text-ink" : "text-ink-muted"}>{f}</span>
              {i < FLOW.length - 1 && <ChevronRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>

      <div role="tablist" aria-label="aiOn layers" className="grid grid-cols-3 gap-1 rounded-2xl bg-canvas-alt p-1">
        {STAGES.map((st, i) => {
          const on = i === s.stage;
          return (
            <button
              key={st.id}
              id={`hero-eco-tab-${st.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="hero-eco-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => pickStage(i)}
              onKeyDown={onTabKey}
              className={`relative min-h-[44px] rounded-xl px-2 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] ${on ? "bg-white shadow-sm" : "hover:bg-white/60"}`}
            >
              <span className={`block text-xs font-medium sm:text-[13px] ${on ? "text-ink" : "text-ink-soft"}`}>{st.label}</span>
              <span className="hidden text-[10px] text-ink-muted sm:block">{st.sub}</span>
              {on && <motion.span layoutId="hero-eco-underline" className="absolute inset-x-4 bottom-0.5 h-0.5 rounded-full" style={{ background: GRADIENT }} />}
            </button>
          );
        })}
      </div>

      <div id="hero-eco-panel" role="tabpanel" aria-labelledby={`hero-eco-tab-${stage.id}`} className="mt-3 min-h-[232px] sm:min-h-[176px]">
        <p className="mb-2 px-1 text-[11px] text-ink-muted sm:hidden">{stage.sub}</p>

        {s.stage === 0 && (
          <div>
            <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {SIGNALS.map((sg, i) => {
                const on = i === s.item;
                return (
                  <li key={sg.name}>
                    <button type="button" aria-pressed={on} onClick={() => pickItem(i)} className={`${tileBase} w-full ${on ? tileOn : tileOff}`}>
                      <sg.icon className="h-4 w-4 shrink-0" style={{ color: sg.soon ? "hsl(var(--ink-muted))" : BLUE }} aria-hidden="true" />
                      <span className="text-[11px] leading-tight text-ink">
                        {sg.short}
                        {sg.soon && <span className="block text-[9px] font-semibold uppercase tracking-wider text-ink-muted">Coming soon</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Detail k={signal.name}>
              <WaveLine kind={signal.wave} id="heroWaveGrad" still={reduced} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink sm:text-[13px]">{signal.name}</p>
                {signal.note && <p className="text-[11px] leading-snug text-ink-soft">{signal.note}</p>}
              </div>
              <span className={`shrink-0 whitespace-nowrap text-xs sm:text-sm ${signal.soon ? "text-ink-muted" : "text-ink"}`} style={{ fontVariantNumeric: "tabular-nums" }}>{signal.value}</span>
            </Detail>
          </div>
        )}

        {s.stage === 1 && (
          <div>
            <ul className="grid grid-cols-4 gap-1.5">
              {SCORES.map((sc, i) => {
                const on = i === s.item;
                return (
                  <li key={sc.name}>
                    <button type="button" aria-pressed={on} onClick={() => pickItem(i)} className={`${tileBase} w-full flex-col !gap-1 !px-1 py-2 text-center ${on ? tileOn : tileOff}`}>
                      <ScoreRing fill={sc.fill} value={sc.value} active={on} still={reduced} />
                      <span className="text-[11px] font-medium leading-tight text-ink sm:text-xs">{sc.name}</span>
                      <span className="text-[9px] uppercase tracking-wider text-ink-muted">{sc.name === "Health Age" ? "Estimated" : "Sample"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Detail k={score.name}>
              <score.icon className="h-5 w-5 shrink-0" style={{ color: PURPLE }} aria-hidden="true" />
              <p className="text-xs leading-snug text-ink-soft sm:text-[13px]"><span className="font-medium text-ink">{score.name}.</span> {score.note}</p>
            </Detail>
          </div>
        )}

        {s.stage === 2 && (
          <div>
            <div className="min-h-[5.25rem] rounded-2xl p-[1px]" style={{ background: GRADIENT }}>
              <div className="flex h-full min-h-[5.125rem] items-start gap-3 rounded-[15px] bg-white px-3 py-3 sm:px-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={feature.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: "rgba(24,120,224,0.1)" }}>
                      <feature.icon className="h-4 w-4" style={{ color: BLUE }} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                        {feature.name}
                        <span className="rounded-full bg-canvas-alt px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-ink-muted">Sample</span>
                      </p>
                      <p className="mt-1 text-[13px] leading-snug text-ink-soft sm:text-sm">{feature.sample}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div ref={chipsRef} className="relative mt-3 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible" style={{ scrollbarWidth: "none" }}>
              {FEATURES.map((f, i) => {
                const on = i === s.item;
                return (
                  <button
                    key={f.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pickItem(i)}
                    className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] ${on ? "border-[#1878E0]/50 bg-white font-medium text-ink" : "border-transparent bg-canvas-alt text-ink-soft hover:bg-white"}`}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
