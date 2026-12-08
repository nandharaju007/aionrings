import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Activity, AudioWaveform, BatteryMedium, CalendarHeart, Droplet, Droplets, Footprints, Gauge, Heart, Moon,
  ShoppingBag, Smartphone, Sparkles, Thermometer, TrendingUp, Utensils, type LucideIcon,
} from "lucide-react";

export const NOT_MEDICAL_LINE = "aiOn is not a medical device. For wellness and informational use only.";

type Feature = { icon: LucideIcon; label: string; note?: string; badge?: string };

const BAND: Feature[] = [
  { icon: Heart, label: "Heart rate" },
  { icon: Droplets, label: "Blood oxygen" },
  { icon: Moon, label: "Sleep" },
  { icon: Thermometer, label: "Skin temperature" },
  { icon: Footprints, label: "Steps" },
  { icon: Activity, label: "ECG on demand", note: "Rhythm Check, taken whenever you choose" },
  { icon: Gauge, label: "Blood pressure trends", note: "Estimates; requires calibration with a cuff reading" },
];

const RING: Feature[] = [
  { icon: Heart, label: "Heart rate" },
  { icon: Droplets, label: "Blood oxygen" },
  { icon: Moon, label: "Sleep" },
  { icon: Thermometer, label: "Skin temperature" },
  { icon: Footprints, label: "Steps" },
  { icon: Activity, label: "ECG on demand", note: "Rhythm Check, taken whenever you choose" },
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
  { icon: Sparkles, label: "Premium: $3.99/month for extra insights" },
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
          <p className="text-xs uppercase tracking-[0.3em] text-ink-soft">Band and Ring</p>
          <h2 id="tracks-heading" className="mt-4 text-4xl font-extralight leading-[1.05] text-ink md:text-6xl">
            What your aiOn tracks
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
          <DeviceCard name="aiOn Band" features={BAND} />
          <DeviceCard name="aiOn Ring" features={RING} />
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-canvas p-7 md:p-9">
          <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-ink">Both devices</h3>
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
          <ul className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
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
