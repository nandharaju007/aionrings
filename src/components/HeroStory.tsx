import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { PriceOffer } from "@/components/PriceOffer";
import { SeasonalHeroAtmosphere, SeasonalHeroLabel } from "@/components/SeasonalTheme";
import together1600 from "@/assets/hero/story-together-1600.webp";
import together960 from "@/assets/hero/story-together-960.webp";
import sunrise1600 from "@/assets/hero/story-sunrise-1600.webp";
import sunrise960 from "@/assets/hero/story-sunrise-960.webp";

// The first photo lives in public/hero under fixed names so index.html can preload it before the app code arrives.
const morning1600 = "/hero/story-morning-1600.webp";
const morning960 = "/hero/story-morning-960.webp";

const BLUE = "#1878E0";
const PURPLE = "#6D28D9";
const GRADIENT = `linear-gradient(120deg, ${BLUE}, ${PURPLE})`;
const EASE = [0.22, 1, 0.36, 1] as const;
const SCENE_MS = 6500;

/**
 * The people in the homepage top section. `focus` is the horizontal point kept in view
 * when a narrow screen crops the photo, so the face and the ring both stay visible.
 */
const SCENES = [
  { id: "morning", label: "A rested morning", wide: morning1600, small: morning960, focus: "82%", alt: "A woman waking up rested in morning light, wearing the aiOn Ring in Midnight" },
  { id: "together", label: "Time together", wide: together1600, small: together960, focus: "66%", alt: "A father laughing with his young daughter in a sunlit park, wearing the aiOn Ring in Midnight" },
  { id: "sunrise", label: "A calm moment", wide: sunrise1600, small: sunrise960, focus: "70%", alt: "A woman pausing with her hand on her heart at sunrise by the sea, wearing the aiOn Ring in Midnight" },
];

/** The homepage top section: people living with the ring, with the headline and one clear next step. */
export function HeroStory({ brand }: { brand: ReactNode }) {
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);

  // the later scenes load after the first paint, so they never delay it
  useEffect(() => {
    const t = window.setTimeout(() => setLoadAll(true), 2200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (reduced || paused || !inView || !loadAll) return;
    const t = window.setInterval(() => setScene((s) => (s + 1) % SCENES.length), SCENE_MS);
    return () => window.clearInterval(t);
  }, [reduced, paused, inView, loadAll]);

  const experience = () =>
    document.getElementById("experience-aion")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const enter = (delay: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } };

  return (
    <section ref={ref} className="relative overflow-hidden bg-canvas" data-testid="hero-story" data-scene={SCENES[scene].id}>
      {/* The photographs */}
      <div className="absolute inset-x-0 top-0 h-[64svh] min-h-[420px] overflow-hidden lg:inset-0 lg:h-full">
        {SCENES.map((s, i) =>
          i === 0 || loadAll ? (
            <motion.img
              key={s.id}
              src={s.wide}
              srcSet={`${s.small} 960w, ${s.wide} 1600w`}
              sizes="(min-width: 1024px) 100vw, 180vw"
              width={1600}
              height={900}
              alt={i === scene ? s.alt : ""}
              aria-hidden={i === scene ? undefined : true}
              fetchPriority={i === 0 ? "high" : "low"}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: `${s.focus} 30%` }}
              initial={false}
              animate={{ opacity: i === scene ? 1 : 0, scale: reduced ? 1 : i === scene ? 1.06 : 1 }}
              transition={{ opacity: { duration: reduced ? 0 : 1.4, ease: "easeInOut" }, scale: { duration: SCENE_MS / 1000 + 1.5, ease: "linear" } }}
            />
          ) : null,
        )}
        {/* soft porcelain light so the words stay readable */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-canvas from-[4%] via-canvas/60 via-[26%] to-transparent to-[52%] lg:hidden" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block" style={{ background: "linear-gradient(90deg, hsl(var(--canvas)) 0%, hsl(var(--canvas) / 0.94) 26%, hsl(var(--canvas) / 0.6) 42%, hsl(var(--canvas) / 0) 62%)" }} />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-canvas/85 to-transparent" />
        <SeasonalHeroAtmosphere active={inView && !reduced} />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col px-5 pb-10 pt-[48svh] text-center sm:px-8 lg:min-h-[min(100svh,880px)] lg:justify-center lg:pb-16 lg:pt-28 lg:text-left">
        <div className="mx-auto w-full max-w-xl lg:mx-0 lg:max-w-[540px]">
          {brand}
          <SeasonalHeroLabel />

          <motion.h1
            className="text-[2rem] font-extralight leading-[1.08] tracking-tight [text-wrap:balance] sm:text-5xl lg:text-[2.6rem] xl:text-[3.1rem]"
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

          <motion.p {...enter(0.7)} className="mx-auto mt-4 max-w-md text-base font-light text-ink-soft md:text-lg lg:mx-0">
            Intelligence you can wear, for the moments that matter most.
          </motion.p>

          <motion.div {...enter(0.8)} className="mt-6">
            <PriceOffer variant="hero" />
          </motion.div>

          <motion.div {...enter(0.85)} className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              to="/preorder"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full px-8 text-base font-medium text-white transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] focus-visible:ring-offset-2"
              style={{ background: GRADIENT, boxShadow: `0 14px 40px -10px ${BLUE}66` }}
            >
              Reserve Yours
            </Link>
            <button
              type="button"
              onClick={experience}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-ink/15 bg-white/75 px-7 text-base font-medium text-ink backdrop-blur transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1878E0] focus-visible:ring-offset-2"
            >
              Experience aiOn
            </button>
          </motion.div>

          <motion.div {...enter(1)} className="mt-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-soft sm:text-[11px]">Know Yourself. Live Better.</p>
            <p className="mt-2 text-[10px] font-medium uppercase leading-relaxed tracking-[0.2em] text-ink-soft sm:text-[11px]">
              Founder Edition · Launching first in North America · Global pre-orders welcome
            </p>
          </motion.div>

          {/* scene picker */}
          <div role="group" aria-label="Choose a photo" className="mt-6 flex items-center justify-center gap-1 lg:justify-start">
            {SCENES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={s.label}
                aria-pressed={i === scene}
                onClick={() => { setLoadAll(true); setPaused(true); setScene(i); }}
                className="group inline-flex h-11 items-center px-1.5 focus-visible:outline-none"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-500 group-focus-visible:ring-2 group-focus-visible:ring-[#1878E0] group-focus-visible:ring-offset-2 ${i === scene ? "w-10" : "w-5 bg-ink/25 group-hover:bg-ink/45"}`}
                  style={i === scene ? { background: GRADIENT } : undefined}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
