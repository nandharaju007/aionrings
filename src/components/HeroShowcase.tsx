import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { HERO_DISPLAY, type HeroDisplay } from "@/lib/hero-display";
import open1152 from "@/assets/hero/gift-box-open-1152.webp";
import open640 from "@/assets/hero/gift-box-open-640.webp";
import closed1152 from "@/assets/hero/gift-box-closed-1152.webp";
import closed640 from "@/assets/hero/gift-box-closed-640.webp";
import heroStudio from "@/assets/hero-concept-studio-v3.jpg";

const SIZES = "(min-width: 1024px) 460px, (min-width: 640px) 400px, 280px";
const FRAME =
  "relative mx-auto w-full max-w-[280px] overflow-hidden rounded-[32px] bg-white shadow-[0_40px_90px_-40px_rgba(24,60,140,0.45)] ring-1 ring-black/5 sm:max-w-[400px] lg:max-w-[460px]";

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

  if (display === "standard") {
    return (
      <div className="relative">
        {glow}
        <div className={FRAME} style={{ aspectRatio: "4 / 5" }}>
          <img
            src={heroStudio}
            width={1920}
            height={1080}
            alt="Hand wearing the aiOn smart ring in a studio setting"
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>
      </div>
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
