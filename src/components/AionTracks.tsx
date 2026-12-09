import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Activity, AudioWaveform, BatteryMedium, Bell, Brain, CalendarDays, CalendarHeart, Droplet, Droplets, Dumbbell,
  FileHeart, Flame, Footprints, Gauge, Heart, HeartPulse, Hourglass, Moon, MoonStar, RefreshCw, ShoppingBag,
  Smartphone, Sparkles, Sunrise, Sunset, Target, Thermometer, TrendingUp, Utensils, type LucideIcon,
} from "lucide-react";

export const NOT_MEDICAL_LINE = "aiOn is not a medical device. For wellness and informational use only.";

type Feature = { icon: LucideIcon; label: string; note?: string; badge?: string };

const RING: Feature[] = [
  { icon: Heart, label: "Heart rate" },
  { icon: Droplets, label: "Blood oxygen" },
  { icon: Moon, label: "Sleep" },
  { icon: Thermometer, label: "Skin temperature" },
  { icon: Footprints, label: "Steps" },
  { icon: Activity, label: "ECG on demand", note: "Rhythm Check, taken whenever you choose" },
  { icon: Gauge, label: "Blood pressure trends", note: "Estimates; requires calibration with a cuff reading" },
  { icon: CalendarHeart, label: "Cycle tracking and women's health insights" },
  { icon: AudioWaveform, label: "HRV", badge: "Coming soon" },
];

const SHARED: { icon: LucideIcon; label: string; value: ReactNode }[] = [
  { icon: BatteryMedium, label: "Battery", value: "4 to 14 days (typical use, varies by settings)" },
  { icon: Droplet, label: "Water", value: "Water resistant" },
  { icon: Smartphone, label: "Display", value: "No screen. All your data lives in the free aiOn app on iPhone and Android." },
  {
    icon: ShoppingBag,
    label: "Availability",
    value: (
      <>
        <Link to="/preorder" className="underline underline-offset-4 hover:text-primary">Pre-order now</Link>
      </>
    ),
  },
];

const APP: { icon: LucideIcon; label: string }[] = [
  { icon: Utensils, label: "Nutrition logging" },
  { icon: CalendarHeart, label: "Women's health and cycle insights" },
  { icon: TrendingUp, label: "Sleep, activity and recovery trends" },
];

const SCORES: { icon: LucideIcon; label: string }[] = [
  { icon: HeartPulse, label: "Vitality" },
  { icon: RefreshCw, label: "Recovery" },
  { icon: Brain, label: "Stress" },
  { icon: Hourglass, label: "Health Age" },
];

const INSIGHTS: { icon: LucideIcon; label: string }[] = [
  { icon: Sparkles, label: "Today's Insight" },
  { icon: CalendarDays, label: "This Week" },
  { icon: Sunrise, label: "Morning Briefing" },
  { icon: Sunset, label: "Evening Reflection" },
  { icon: MoonStar, label: "Sleep insights" },
  { icon: FileHeart, label: "ECG Wellness Report" },
  { icon: Utensils, label: "Nutrition insights" },
  { icon: Dumbbell, label: "Workout insights" },
  { icon: Target, label: "Quests" },
  { icon: Flame, label: "XP and streaks" },
  { icon: Bell, label: "Notifications" },
];

function DeviceCard({ name, features }: { name: string; features: Feature[] }) {
  return (
    <div className="rounded-3xl border border-border bg-white p-7 md:p-9">
      <h3 className="text-2xl font-light text-ink">{name}</h3>
      <ul className="mt-6 divide-y divide-border">
        {features.map(({ icon: Icon, label, note, badge }) => (
          <li key={label} className="flex items-start gap-4 py-3.5">
            <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-base text-ink">
                <span>{label}</span>
                {badge && (
                  <span className="rounded-full border border-ink/30 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                    {badge}
                  </span>
                )}
              </p>
              {note && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Owner-confirmed feature comparison. Every item here comes from the owner's list; add nothing that is not on it. */
export function AionTracks({ className = "" }: { className?: string }) {
  return (
    <section id="tracks" aria-labelledby="tracks-heading" className={`relative bg-white ${className}`}>
      <div className="container mx-auto max-w-5xl px-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-ink-soft">aiOn Ring</p>
          <h2 id="tracks-heading" className="mt-4 text-4xl font-extralight leading-[1.05] text-ink md:text-6xl">
            What your aiOn tracks
          </h2>
        </div>

        <div className="mx-auto mt-10 max-w-2xl md:mt-14">
          <DeviceCard name="aiOn Ring" features={RING} />
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-white p-7 md:p-9">
          <h3 className="text-2xl font-light text-ink">The four scores</h3>
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {SCORES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-canvas px-4 py-6 text-center">
                <Icon aria-hidden="true" className="h-6 w-6 text-primary" />
                <span className="text-base text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-white p-7 md:p-9">
          <h3 className="text-2xl font-light text-ink">Insight features</h3>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {INSIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4 border-b border-border py-3.5">
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-base text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-canvas p-7 md:p-9">
          <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-ink">Ring essentials</h3>
          <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {SHARED.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-4">
                <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <dt className="text-sm font-medium text-ink">{label}</dt>
                  <dd className="mt-1 text-base leading-relaxed text-ink-soft">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">{NOT_MEDICAL_LINE}</p>

        <div className="mt-14 md:mt-20">
          <h2 className="text-center text-3xl font-extralight text-ink md:text-5xl">In the aiOn app</h2>
          <ul className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
            {APP.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4 rounded-2xl border border-border bg-white px-5 py-4">
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-base text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
