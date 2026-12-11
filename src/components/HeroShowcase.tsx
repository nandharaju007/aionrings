import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HERO_DISPLAY, type HeroDisplay } from "@/lib/hero-display";
import open1152 from "@/assets/hero/gift-box-open-1152.webp";
import open640 from "@/assets/hero/gift-box-open-640.webp";
import closed1152 from "@/assets/hero/gift-box-closed-1152.webp";
import closed640 from "@/assets/hero/gift-box-closed-640.webp";
import heroStudio from "@/assets/hero-concept-studio-v3.jpg";
import { HeroEcosystem } from "@/components/HeroEcosystem";

const SIZES = "(min-width: 1024px) 460px, (min-width: 640px) 400px, 280px";
const FRAME =
  "relative mx-auto w-full max-w-[280px] overflow-hidden rounded-[32px] bg-white shadow-[0_40px_90px_-40px_rgba(24,60,140,0.45)] ring-1 ring-black/5 sm:max-w-[400px] lg:max-w-[460px]";

const VITALS = [
  { l: "HR", v: "62 bpm" },
  { l: "SpO₂", v: "98%" },
  { l: "Temp", v: "36.7°" },
  { l: "Sleep", v: "87" },
  { l: "Steps", v: "8,240" },
];

const INSIGHTS = [
  "Recovery is trending up, so your body is ready for more today.",
  "Resting heart rate steady overnight. Nice consistency.",
  "Sleep quality improved 12% this week.",
  "Steps are ahead of your weekly average.",
];

/** One sample insight at a time, over the hand photo. */
function HeroInsightTicker() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setI((p) => (p + 1) % INSIGHTS.length), 3800);
    return () => window.clearInterval(t);
  }, [reduced]);
  return (
    <div className="max-w-full rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur-sm sm:px-4">
      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.5 }}
          className="text-center text-[10px] leading-snug sm:text-xs"
          style={{ color: "rgba(255,255,255,0.92)" }}
        >
          {INSIGHTS[i]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/** The product display on the right of the homepage top section. */
export function HeroShowcase({ display = HERO_DISPLAY }: { display?: HeroDisplay }) {
  const reduced = useReducedMotion();
  // closed box -> opened box -> one pass of light, then it rests.
  const [stage, setStage] = useState<"closed" | "open" | "rest">(reduced ? "rest" : "closed");

  useEffect(() => {
    if (reduced || display !== "holiday-gift") return;
    const a = window.setTimeout(() => setStage("open"), 1100);
    const b = window.setTimeout(() => setStage("rest"), 4200);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [reduced, display]);

  const glow = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-8 -z-10 rounded-full opacity-70 blur-3xl"
      style={{ background: "radial-gradient(closest-side, rgba(24,120,224,0.22), rgba(109,40,217,0.14) 55%, transparent 100%)" }}
    />
  );

  if (display === "standard" || display === "ecosystem") {
    const eco = display === "ecosystem";
    return (
      <figure className="relative">
        {glow}
        <div
          className={`relative mx-auto w-full overflow-hidden rounded-[32px] shadow-[0_40px_90px_-40px_rgba(24,60,140,0.45)] ring-1 ring-black/5 ${eco ? "aspect-[5/4] max-w-[640px] sm:aspect-[16/9] lg:max-w-none" : "aspect-[5/4] max-w-[420px] sm:max-w-[520px] lg:max-w-none"}`}
          data-testid="hero-hand-photo"
        >
          <img
            src={heroStudio}
            width={1920}
            height={1080}
            alt="Hand wearing the aiOn smart ring, engraved with the aiOn name, in a warm studio setting"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: "66% 45%", filter: "contrast(1.04) saturate(1.03)" }}
            fetchPriority="high"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(to bottom, rgba(10,22,40,0.28) 0%, transparent 24%, transparent 62%, rgba(10,22,40,0.6) 100%)" }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center px-3 sm:top-5">
            <HeroInsightTicker />
          </div>
          {!eco && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 pb-4 sm:gap-x-5 sm:pb-5">
            {VITALS.map((m) => (
              <span key={m.l} className="flex items-baseline gap-1.5 text-[11px] tracking-wide sm:text-[13px]">
                <span style={{ color: "rgba(255,255,255,0.78)" }}>{m.l}</span>
                <span style={{ color: "#fff", fontVariantNumeric: "tabular-nums" }}>{m.v}</span>
              </span>
            ))}
          </div>}
        </div>
        {eco && (
          <div className="relative z-10 mx-auto -mt-10 w-[calc(100%-1rem)] max-w-[620px] sm:-mt-12 sm:w-[calc(100%-3rem)] lg:max-w-none">
            <HeroEcosystem />
          </div>
        )}
        <figcaption className="mt-3 text-center text-[11px] leading-relaxed text-ink-muted">
          {eco
            ? "Sample readings, scores and insights shown for illustration. aiOn is not a medical device. For wellness and informational use only."
            : "Sample readings shown for illustration."}
        </figcaption>
      </figure>
    );
  }

  const opened = stage !== "closed";
  return (
    <figure className="relative">
      {glow}
      <div className={FRAME} style={{ aspectRatio: "4 / 5" }} data-testid="hero-gift-box" data-stage={stage}>
        <img
          src={open1152}
          srcSet={`${open640} 640w, ${open1152} 1152w`}
          sizes={SIZES}
          width={1152}
          height={1440}
          alt="aiOn titanium smart ring in Silver, standing in an open midnight-blue presentation box with a softly lit rim, beside a silver ribbon"
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
          decoding="async"
        />
        {!reduced && (
          <img
            src={closed1152}
            srcSet={`${closed640} 640w, ${closed1152} 1152w`}
            sizes={SIZES}
            width={1152}
            height={1440}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ opacity: opened ? 0 : 1, transform: opened ? "scale(1.03)" : "scale(1)" }}
          />
        )}
        {/* one soft pass of light across the titanium once the box is open */}
        {!reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/2 transition-[transform,opacity] ease-out"
            style={{
              left: 0,
              background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)",
              transform: stage === "closed" ? "translateX(-120%)" : "translateX(260%)",
              opacity: stage === "open" ? 1 : 0,
              transitionDuration: stage === "open" ? "2200ms" : "600ms",
              transitionDelay: stage === "open" ? "900ms" : "0ms",
            }}
          />
        )}
      </div>
      <figcaption className="mt-5 text-center">
        <p className="text-lg font-light tracking-tight text-ink md:text-xl">Give the Gift of Better Wellness.</p>
        <p className="mx-auto mt-1 max-w-sm text-sm font-light text-ink-soft">
          A thoughtful gift for someone you love. A smarter way to understand yourself.
        </p>
        <p className="mt-2 text-[11px] text-ink-muted">Gift presentation shown for illustration. Packaging may vary.</p>
      </figcaption>
    </figure>
  );
}
