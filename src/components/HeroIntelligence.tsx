import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Activity, BedDouble, BatteryCharging, Wind } from "lucide-react";
import { FEATURES, SCORES, SIGNALS } from "@/components/HeroEcosystem";
import backdrop1600 from "@/assets/hero/ripple-backdrop-1600.webp";
import backdrop900 from "@/assets/hero/ripple-backdrop-900.webp";
import ringMidnight from "@/assets/hero/ring-midnight-640.webp";
import ringSilver from "@/assets/hero/ring-silver-640.webp";
import ringRose from "@/assets/hero/ring-rose-640.webp";
import appSleep from "@/assets/hero/app-sleep.webp";
import appRecovery from "@/assets/hero/app-recovery.webp";
import appActivity from "@/assets/hero/app-activity.webp";

const BLUE = "#1878E0";
const PURPLE = "#6D28D9";
const GRADIENT = `linear-gradient(120deg, ${BLUE}, ${PURPLE})`;
const EASE = [0.22, 1, 0.36, 1] as const;
const MODE_MS = 5600;

const FINISHES = [
  { name: "Midnight", src: ringMidnight, swatch: "linear-gradient(135deg,#4a4d52,#17181b)" },
  { name: "Silver", src: ringSilver, swatch: "linear-gradient(135deg,#f1f3f5,#aab0b8)" },
  { name: "Rose Gold", src: ringRose, swatch: "linear-gradient(135deg,#f0c7b3,#c98e74)" },
];

/**
 * "Experience aiOn Intelligence": four sample moments. Each lights the signals involved,
 * sets the four sample scores and shows one sample insight. signals/features are indexes
 * into the shared SIGNALS and FEATURES lists; scores follow the SCORES order.
 */
const MODES = [
  { id: "sleep", label: "Sleep", icon: BedDouble, moment: "Waking up, and understanding your night.", signals: [2, 0, 1, 3], scores: [86, 88, 24, 34], features: [4, 2], insight: "Your sleep consistency is improving.", screen: appSleep, screenBg: "#020e23", screenAlt: "aiOn app Last Night sleep screen" },
  { id: "recovery", label: "Recovery", icon: BatteryCharging, moment: "Starting the day knowing what your body is ready for.", signals: [0, 2, 3], scores: [82, 78, 30, 34], features: [0, 1], insight: "Your body is ready for a more active day.", screen: appRecovery, screenBg: "#0b1627", screenAlt: "aiOn app Recovery screen" },
  { id: "activity", label: "Activity", icon: Activity, moment: "Moving, and understanding your activity.", signals: [4, 0, 1, 5], scores: [88, 74, 28, 34], features: [7, 8, 9, 6], insight: "You're building healthier habits, one day at a time.", screen: appActivity, screenBg: "#0b1627", screenAlt: "aiOn app Activity screen" },
  { id: "stress", label: "Stress", icon: Wind, moment: "Pausing for a moment in a busy day.", signals: [0, 6, 3, 2], scores: [76, 70, 58, 34], features: [10, 3, 5], insight: "Take a moment to recharge.", screen: null, screenBg: "#0b1627", screenAlt: "" },
] as const;

const FLOW = ["Your body", "aiOn Ring", "Signals", "Intelligence", "Scores", "Insights", "Better habits"];

function ScoreDial({ value, fill, still, size }: { value: number; fill: number; still: boolean; size: string }) {
  return (
    <span className={`relative inline-flex items-center justify-center ${size}`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="heroIntelDial" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00A9E0" />
            <stop offset="55%" stopColor={BLUE} />
            <stop offset="100%" stopColor={PURPLE} />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" fill="rgba(255,255,255,0.55)" stroke="rgba(24,120,224,0.12)" strokeWidth="3" />
        <motion.circle
          cx="32" cy="32" r="28" fill="none" stroke="url(#heroIntelDial)" strokeWidth="3.5" strokeLinecap="round"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: fill }}
          transition={{ duration: still ? 0 : 1.1, ease: EASE }}
        />
      </svg>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={value}
          initial={still ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={still ? undefined : { opacity: 0, y: -5 }}
          transition={{ duration: 0.25 }}
          className="text-lg font-light text-ink sm:text-xl"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** The homepage top section: the real ring floating at the centre of its signals, scores and insights. */
/**
 * With `brand` it is the top of the page (headline and buttons included); without it, it is
 * the "Experience aiOn" section that sits under a visual top section.
 */
export function HeroIntelligence({ brand }: { brand?: ReactNode }) {
  const top = brand !== undefined;
  const reduced = !!useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.25 });
  const [mode, setMode] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [signal, setSignal] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [finish, setFinish] = useState(0);
  const [allFinishes, setAllFinishes] = useState(false);

  useEffect(() => {
    if (!auto || paused || reduced || !inView) return;
    const t = window.setInterval(() => {
      setMode((m) => (m + 1) % MODES.length);
      setSignal(null);
    }, MODE_MS);
    return () => window.clearInterval(t);
  }, [auto, paused, reduced, inView]);

  // the other two finishes load after the first paint, so they never delay it
  useEffect(() => {
    const t = window.setTimeout(() => setAllFinishes(true), 2500);
    return () => window.clearTimeout(t);
  }, []);

  // gentle depth: the ring and its backdrop drift a few pixels with the cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const ringX = useTransform(sx, (v) => v * 12);
  const ringY = useTransform(sy, (v) => v * 9);
  const backX = useTransform(sx, (v) => v * -8);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const m = MODES[mode];
  const lit = m.signals as readonly number[];
  const pickMode = (i: number) => { setAuto(false); setMode(i); setSignal(null); };
  // "Experience aiOn": bring the ring into view and step to the next sample moment
  const experience = () => {
    setAuto(true);
    setSignal(null);
    setMode((x) => (x + 1) % MODES.length);
    document.getElementById("hero-orbit")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  };
  const sig = signal === null ? null : SIGNALS[signal];
  const sc = score === null ? null : SCORES[score];
  const enter = (delay: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } };

  return (
    <section id="experience-aion" className="relative scroll-mt-16 overflow-hidden bg-canvas" data-testid="hero-intelligence" data-mode={m.id}>
      {/* sculpted ripple backdrop, generated scenery behind the real ring */}
      <motion.img
        src={backdrop1600}
        srcSet={`${backdrop900} 900w, ${backdrop1600} 1600w`}
        sizes="100vw"
        width={1600}
        height={900}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-x-[-2%] bottom-0 h-[62%] w-[104%] max-w-none object-cover object-[50%_72%] lg:h-[78%]"
        style={{ x: backX, maskImage: "linear-gradient(to bottom, transparent 0%, black 38%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 38%)" }}
      />

      <div className={`relative z-10 mx-auto max-w-[1440px] px-5 pb-10 text-center sm:px-8 ${top ? "pt-20 md:pt-24 lg:pt-20" : "pt-14 lg:pt-16"}`}>
        <div
          ref={stageRef}
          className={`grid items-center gap-y-8 ${top ? "lg:min-h-[calc(100svh-11rem)]" : ""} lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,430px)_minmax(0,0.75fr)] lg:grid-rows-[auto_auto] lg:gap-x-6 lg:gap-y-6 xl:grid-cols-[minmax(0,1.15fr)_440px_minmax(0,0.75fr)] xl:gap-x-8 2xl:grid-cols-[minmax(0,1fr)_470px_minmax(0,0.8fr)] 2xl:gap-x-12`}
          onPointerMove={onMove}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => { setPaused(false); mx.set(0); my.set(0); }}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
        {top ? (<>
        {brand}

        <motion.h1
          className="text-[2rem] font-extralight leading-[1.08] tracking-tight [text-wrap:balance] sm:text-5xl lg:text-[1.95rem] xl:whitespace-nowrap xl:text-[clamp(2.05rem,2.6vw,2.6rem)]"
          initial={reduced ? false : "hidden"}
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.18 } } }}
        >
          <motion.span variants={{ hidden: { opacity: 0, y: 26, filter: "blur(8px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }} transition={{ duration: 1, ease: EASE }} className="block text-ink">
            Your body has been talking.
          </motion.span>
          <motion.span
            variants={{ hidden: { opacity: 0, y: 26, filter: "blur(8px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }}
            transition={{ duration: 1, ease: EASE }}
            className="block bg-clip-text pb-1 text-transparent"
            style={{ backgroundImage: GRADIENT }}
          >
            You just couldn't hear it.
          </motion.span>
        </motion.h1>

        <motion.p {...enter(0.7)} className="mx-auto mt-4 max-w-xl text-base font-light text-ink-soft md:text-lg lg:mx-0 lg:max-w-md lg:text-base xl:text-lg">
          Intelligence you can wear. A titanium ring and app that turn your body's signals into
          four wellness scores and personal insights.
        </motion.p>

        <motion.div {...enter(0.85)} className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
          <Link
            to="/preorder"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-[15px] font-medium text-white sm:px-8 sm:text-base lg:px-6 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] focus-visible:ring-offset-2"
            style={{ background: GRADIENT, boxShadow: `0 14px 40px -10px ${BLUE}66` }}
          >
            Reserve Yours
          </Link>
          <button
            type="button"
            onClick={experience}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-ink/15 bg-white/70 px-5 text-[15px] font-medium text-ink sm:px-7 sm:text-base lg:px-5 backdrop-blur transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] focus-visible:ring-offset-2"
          >
            Experience aiOn
          </button>
        </motion.div>

        </>) : (<>
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-muted sm:text-[11px]">Experience aiOn</p>
          <h2 className="mt-3 text-3xl font-extralight leading-[1.1] tracking-tight text-ink [text-wrap:balance] sm:text-4xl lg:text-[2rem] xl:text-[2.4rem]">
            Your body. Your signals. <span className="bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Your intelligence.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base font-light text-ink-soft lg:mx-0 lg:max-w-md">
            A titanium ring and app that turn your body's signals into four wellness scores and personal insights.
          </p>
        </>)}
          <motion.div {...enter(1)} className="mt-8">
          <p id="hero-experience-label" className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-muted sm:text-[11px]">Experience aiOn Intelligence</p>
          <div role="group" aria-labelledby="hero-experience-label" className="mx-auto mt-3 inline-flex max-w-full gap-1 rounded-full bg-white/70 p-1 shadow-[0_10px_30px_-18px_rgba(24,60,140,0.5)] ring-1 ring-black/5 backdrop-blur">
            {MODES.map((md, i) => {
              const on = i === mode;
              return (
                <button
                  key={md.id}
                  id={`hero-mode-${md.id}`}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickMode(i)}
                  className={`relative inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] sm:px-5 sm:text-sm lg:px-4 2xl:px-5 ${on ? "text-white" : "text-ink-soft hover:text-ink"}`}
                >
                  {on && <motion.span layoutId="hero-mode-pill" className="absolute inset-0 rounded-full" style={{ background: GRADIENT }} transition={{ duration: reduced ? 0 : 0.45, ease: EASE }} />}
                  <md.icon className="relative hidden h-4 w-4 sm:block lg:hidden 2xl:block" aria-hidden="true" />
                  <span className="relative font-medium">{md.label}</span>
                </button>
              );
            })}
          </div>

          </motion.div>
        </div>

            {/* The ring and its signals */}
            <motion.div {...enter(0.3)} className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="relative mx-auto aspect-square w-[calc(100%-56px)] max-w-[330px] sm:max-w-[440px] lg:max-w-[470px]" id="hero-orbit" data-testid="hero-orbit">
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="heroIntelOrbit" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={BLUE} />
                      <stop offset="100%" stopColor={PURPLE} />
                    </linearGradient>
                  </defs>
                  <motion.g style={{ transformOrigin: "50px 50px" }} animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 160, repeat: Infinity, ease: "linear" }}>
                    <circle cx="50" cy="50" r="46" fill="none" stroke="url(#heroIntelOrbit)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="0.6 2.4" vectorEffect="non-scaling-stroke" />
                  </motion.g>
                  <circle cx="50" cy="50" r="34" fill="none" stroke="url(#heroIntelOrbit)" strokeOpacity="0.14" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  {SIGNALS.map((s, i) => {
                    const a = ((-90 + i * (360 / SIGNALS.length)) * Math.PI) / 180;
                    const on = lit.includes(i);
                    return (
                      <motion.line
                        key={s.name}
                        x1={50 + 27 * Math.cos(a)} y1={50 + 27 * Math.sin(a)} x2={50 + 41 * Math.cos(a)} y2={50 + 41 * Math.sin(a)}
                        stroke={s.tint} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1.2 2" vectorEffect="non-scaling-stroke"
                        initial={false}
                        animate={{ opacity: on ? 0.9 : 0, strokeDashoffset: on && !reduced ? [0, -6.4] : 0 }}
                        transition={{ opacity: { duration: 0.5 }, strokeDashoffset: { duration: 1.6, repeat: Infinity, ease: "linear" } }}
                      />
                    );
                  })}
                </svg>

                <div aria-hidden="true" className="pointer-events-none absolute inset-[16%] rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgba(24,120,224,0.20), rgba(109,40,217,0.12) 60%, transparent)" }} />

                <motion.div className="absolute inset-[21%]" style={{ x: ringX, y: ringY }}>
                  <motion.div
                    className="relative h-full w-full"
                    initial={reduced ? false : { opacity: 0, scale: 0.86, filter: "blur(10px)" }}
                    animate={reduced ? undefined : { opacity: 1, scale: 1, filter: "blur(0px)", y: [0, -9, 0] }}
                    transition={{ duration: 1.4, ease: EASE, y: { duration: 7, repeat: Infinity, ease: "easeInOut" } }}
                  >
                    {FINISHES.map((f, i) =>
                      i === 0 || allFinishes ? (
                        <img
                          key={f.name}
                          src={f.src}
                          width={640}
                          height={640}
                          alt={i === finish ? `aiOn smart ring in ${f.name}, engraved with the aiOn name` : ""}
                          aria-hidden={i === finish ? undefined : true}
                          fetchPriority={i === 0 ? "high" : "low"}
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700"
                          style={{ opacity: i === finish ? 1 : 0, filter: "drop-shadow(0 26px 30px rgba(20,40,90,0.28))" }}
                        />
                      ) : null,
                    )}
                  </motion.div>
                </motion.div>

                {SIGNALS.map((s, i) => {
                  const a = ((-90 + i * (360 / SIGNALS.length)) * Math.PI) / 180;
                  const on = lit.includes(i);
                  const picked = signal === i;
                  return (
                    <motion.button
                      key={s.name}
                      type="button"
                      aria-pressed={picked}
                      aria-label={s.soon ? `${s.name}, coming soon` : s.name}
                      onClick={() => { setAuto(false); setSignal(picked ? null : i); }}
                      className="group absolute z-10 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl focus-visible:outline-none"
                      style={{ left: `${50 + 46 * Math.cos(a)}%`, top: `${50 + 46 * Math.sin(a)}%` }}
                      initial={reduced ? false : { opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: reduced ? 0 : 1.2 + i * 0.07, ease: EASE }}
                    >
                      <span
                        className="relative grid h-11 w-11 place-items-center rounded-full bg-white/85 backdrop-blur transition-[box-shadow,transform] duration-300 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[#1878E0] group-focus-visible:ring-offset-2 sm:h-12 sm:w-12"
                        style={{ boxShadow: on || picked ? `0 0 0 1.5px ${s.tint}, 0 12px 26px -10px ${s.tint}` : "0 0 0 1px rgba(10,22,40,0.08), 0 8px 18px -12px rgba(10,22,40,0.4)" }}
                      >
                        <s.icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" style={{ color: s.tint, opacity: on || picked ? 1 : 0.7 }} aria-hidden="true" />
                        {on && !reduced && (
                          <motion.span className="absolute inset-0 rounded-full" style={{ border: `1px solid ${s.tint}` }} animate={{ scale: [1, 1.55], opacity: [0.55, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }} />
                        )}
                      </span>
                      <span className={`text-[10px] leading-tight sm:text-[11px] ${on || picked ? "font-medium text-ink" : "text-ink-soft"}`}>
                        {s.short}
                        {s.soon && <span className="block text-[8px] font-semibold uppercase tracking-wider text-ink-muted">Coming soon</span>}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* what the picked signal tells you, or the moment this sample shows */}
              <div className="mx-auto mt-12 flex min-h-[3.5rem] max-w-md items-center justify-center px-2" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p key={sig ? sig.name : m.id} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: 0.3 }} className="text-sm font-light leading-snug text-ink-soft">
                    {sig ? (
                      <><span className="font-medium text-ink">{sig.name}.</span> {sig.benefit}</>
                    ) : (
                      <>{m.moment} <span className="text-ink-muted">Tap a signal to see what it tells you.</span></>
                    )}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div role="radiogroup" aria-label="Ring finish" className="mt-2 flex items-center justify-center gap-2">
                {FINISHES.map((f, i) => {
                  const on = i === finish;
                  return (
                    <button
                      key={f.name}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => { setAllFinishes(true); setFinish(i); }}
                      onPointerEnter={() => setAllFinishes(true)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full whitespace-nowrap px-2.5 text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] ${on ? "bg-white/80 text-ink ring-1 ring-black/10" : "text-ink-soft hover:text-ink"}`}
                    >
                      <span aria-hidden="true" className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ background: f.swatch }} />
                      {f.name}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* The four scores */}
            <motion.div {...enter(1.1)} className="lg:col-start-1 lg:row-start-2 lg:self-start lg:text-left">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-muted sm:text-[11px]">Four wellness scores</p>
              <ul className="mx-auto mt-4 grid max-w-md grid-cols-4 gap-1 lg:mx-0 lg:max-w-[360px]">
                {SCORES.map((s, i) => {
                  const v = m.scores[i];
                  const on = score === i;
                  return (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => { setAuto(false); setScore(on ? null : i); }}
                        className="group flex w-full flex-col items-center gap-1.5 rounded-2xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0]"
                      >
                        <span className={`rounded-full transition-shadow duration-300 ${on ? "shadow-[0_14px_34px_-12px_rgba(109,40,217,0.55)]" : "group-hover:shadow-[0_14px_34px_-14px_rgba(24,120,224,0.5)]"}`}>
                          <ScoreDial value={v} fill={s.name === "Health Age" ? s.fill : v / 100} still={reduced} size="h-16 w-16 sm:h-20 sm:w-20 lg:h-[72px] lg:w-[72px]" />
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-ink sm:text-[13px]">{s.name}</span>
                        <span className="text-[9px] uppercase tracking-wider text-ink-muted">{s.name === "Health Age" ? "Estimated" : "Sample"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mx-auto mt-3 min-h-[2.5rem] max-w-xs text-[13px] lg:mx-0 font-light leading-snug text-ink-soft" aria-live="polite">
                {sc ? <><span className="font-medium text-ink">{sc.name}.</span> {sc.note}</> : "Your signals, brought together into four scores. Tap a score to learn more."}
              </p>
            </motion.div>

            {/* The app: insights and guidance */}
            <motion.div {...enter(1.2)} className="lg:col-start-3 lg:row-span-2 lg:row-start-1">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-muted sm:text-[11px]">Personal insights</p>
              <div className="relative mx-auto mt-4 w-full max-w-[300px]">
                <div className="relative mx-auto aspect-[9/17] w-[190px] overflow-hidden rounded-[30px] border-[5px] border-[#0a1220] shadow-[0_40px_70px_-35px_rgba(10,22,60,0.7)] lg:w-[204px]" style={{ background: m.screenBg }} data-testid="hero-phone">
                  <span aria-hidden="true" className="absolute left-1/2 top-1.5 z-10 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black" />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={m.id} className="absolute inset-0 pt-6" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: 0.4 }}>
                      {m.screen ? (
                        <img src={m.screen} alt={m.screenAlt} width={360} height={700} loading="lazy" decoding="async" className="w-full" />
                      ) : (
                        <div className="flex h-full flex-col items-center px-4 pt-5" style={{ color: "#fff" }}>
                          <span className="text-sm font-medium">Stress</span>
                          <span className="relative mt-6 grid h-24 w-24 place-items-center">
                            <motion.span className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(90,160,255,0.55), rgba(120,80,230,0.15) 70%, transparent)" }} animate={reduced ? undefined : { scale: [0.8, 1.15, 0.8] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
                            <span className="relative text-xs" style={{ color: "rgba(255,255,255,0.9)" }}>Breathe</span>
                          </span>
                          <span className="mt-6 text-[9px] uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.6)" }}>Illustration</span>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="relative z-10 -mt-24 rounded-2xl p-px text-left shadow-[0_24px_50px_-28px_rgba(24,60,140,0.6)]" style={{ background: GRADIENT }}>
                  <div className="min-h-[5.5rem] rounded-[15px] bg-white/95 px-4 py-3 backdrop-blur">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div key={m.id} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: 0.3 }}>
                        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                          {FEATURES[m.features[0]].name}
                          <span className="rounded-full bg-canvas-alt px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-ink-muted">Sample</span>
                        </p>
                        <p className="mt-1 text-[15px] font-light leading-snug text-ink">{m.insight}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
              <ul className="mx-auto mt-4 flex max-w-[340px] flex-wrap justify-center gap-x-2.5 gap-y-1" aria-label="Insight features in the aiOn app">
                {FEATURES.map((f, i) => {
                  const on = (m.features as readonly number[]).includes(i);
                  return (
                    <li key={f.name} className={`text-[11px] transition-colors duration-500 ${on ? "font-medium text-ink" : "text-ink-muted"}`}>
                      {f.name}
                    </li>
                  );
                })}
              </ul>
            </motion.div>
        </div>

          <ol className="mx-auto mt-8 hidden max-w-4xl items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink-muted md:flex" aria-label="How aiOn works">
            {FLOW.map((f, i) => (
              <li key={f} className="flex items-center gap-2">
                {f}
                {i < FLOW.length - 1 && <span aria-hidden="true" className="h-px w-5" style={{ background: GRADIENT, opacity: 0.6 }} />}
              </li>
            ))}
          </ol>

        <div className="mt-6">
          {top && (<>
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-soft">Know Yourself. Live Better.</p>
          <p className="mt-2 text-[10px] font-medium uppercase leading-relaxed tracking-[0.24em] text-ink-soft md:text-[11px]">
            Founder Edition · Launching first in North America · Global pre-orders welcome
          </p>
          </>)}
          <p className="mx-auto mt-3 max-w-2xl text-[11px] leading-relaxed text-ink-muted">
            Sample scores, insights and app screens shown for illustration. Backdrop is illustrative. aiOn is not a medical device. For wellness and informational use only.
          </p>
        </div>
      </div>
    </section>
  );
}
