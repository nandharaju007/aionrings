import type { BlogPost } from "../types";
import image from "@/assets/circular-data.jpg";

export const post: BlogPost = {
  slug: "hrv-explained",
  title: "HRV Explained: What Those Numbers Really Mean",
  dek: "Heart rate variability is the most talked-about number in wearables, and the most misread.",
  category: "Heart & Rhythm",
  format: "Explainer",
  publishedAt: "2026-12-08",
  image,
  imageAlt: "Concentric glowing rings in teal on a dark background, suggesting a pulse",
  featured: true,
  seo: {
    title: "HRV Explained: What Is Heart Rate Variability?",
    description: "What heart rate variability is, why a higher number is not always better, what a good HRV looks like for you, and how to use it without overthinking it.",
    primary: "heart rate variability",
    secondary: ["HRV", "what is heart rate variability", "HRV tracking"],
    longTail: ["what is a good heart rate variability", "how to improve heart rate variability", "why is my HRV low in the morning"],
    intent: "Informational: defining HRV and interpreting a personal reading.",
    audience: "New wearable owners puzzled by an HRV number, and readers comparing their figure with someone else's.",
  },
  body: `Somewhere in your wearable app there is a number, measured in milliseconds, that goes up and down for reasons nobody explained. Your friend's is 85. Yours is 42. You have a strong suspicion this means you are losing.

It does not. But to see why, it helps to understand what is being measured.

## Your heart is not a metronome

If your heart rate is 60 beats per minute, it is tempting to picture one beat every second, as steady as a clock. A healthy heart does not work that way. The gap between one beat and the next might be 0.95 seconds, then 1.08, then 1.01. Heart rate variability, or HRV, is simply a measure of how much those gaps differ.

It sounds like the sort of irregularity you would want to avoid. In fact, some variability is a sign of a system that is responsive.

The reason lies in the autonomic nervous system, the part of you that runs things without being asked. It has two branches working in constant negotiation. One prepares you for action: it speeds the heart and sharpens attention. The other handles rest, digestion and repair, and slows things down. Your heartbeat is being nudged by both, moment to moment, and that tug in two directions is what produces the variation.

When you are rested and at ease, the calming branch has more say, and variability tends to be higher. Under strain, whether from a hard training block, a bad night, a cold coming on, or a tense week, the action branch dominates and the beats become more uniform. The Cleveland Clinic's overview of HRV describes this balance well.

## Why your number is not your friend's number

This is the part most people get wrong. HRV varies enormously between individuals. It generally declines with age. It differs with genetics, fitness and sex. Different devices also calculate it in different ways and at different times, so the figure on one brand is not directly comparable with the figure on another.

All of which means there is no universal good score. A 42 that is normal for you tells a healthier story than an 85 that is well below someone else's usual.

The only comparison that means anything is you against you. What is your typical range over the past few weeks, and where does today sit within it?

## What moves it

Once you start watching your own baseline, the influences become obvious, and sometimes a little humbling.

- **Sleep.** A short or broken night usually shows up the next morning.
- **Alcohol.** Even moderate drinking tends to push overnight HRV down.
- **Training.** A hard session lowers it for a while. That is expected, and it should rebound.
- **Illness.** A drop that arrives before you feel anything can be an early hint that your body is fighting something.
- **Stress.** The mental kind counts. Your nervous system does not much distinguish between a deadline and a sprint.

Notice that most of these are ordinary life. A low reading is not a verdict on your health. More often it is a fair summary of yesterday.

## How to use it without overthinking it

Read trends, not mornings. A single low day means very little. A week sitting below your usual range, particularly alongside a rising resting heart rate, is your body asking for something: more sleep, an easier training week, a quieter weekend.

Read it together with how you feel. If the number is low and you feel fine, go about your day. If the number is fine and you feel dreadful, believe yourself.

And do not chase it. People who try to maximize HRV directly tend to end up anxious, which rather defeats the purpose. The habits that support it are the unglamorous ones: regular sleep, regular movement, less alcohol, some time each day that is not hurried. Slow, relaxed breathing can help in the moment, too.

It is also worth saying what HRV is not. It is not a diagnostic test, and a wearable reading cannot tell you whether your heart is healthy. If you ever have symptoms that worry you, such as chest pain, fainting or a racing heart at rest, see a doctor rather than a graph.

## Where aiOn comes in

Overnight is the best time to measure HRV, because you are still and the signal is clean. The [aiOn Ring](/ring) reads it while you sleep and compares it against your own history rather than a population average.

You can see the number if you want it. But it is mostly used behind the scenes, as one of the inputs to your morning Vitality Score and the day's suggestion. That is deliberate. HRV is a wonderful signal and a poor headline, and most of us are better served by "take it easier today" than by "47 milliseconds."

For more on what the night reveals, read [what your body does while you sleep](/blog/what-your-body-does-while-you-sleep). And if your interest is in training, [why recovery matters](/blog/why-recovery-matters) picks up where this leaves off.`,
  sources: [
    { label: "Cleveland Clinic: Heart Rate Variability (HRV)", url: "https://my.clevelandclinic.org/health/symptoms/21773-heart-rate-variability-hrv" },
    { label: "National Heart, Lung, and Blood Institute: How the Heart Beats", url: "https://www.nhlbi.nih.gov/health/heart/heart-beats" },
  ],
  cta: { heading: "Your baseline, not anyone else's", text: "aiOn compares each night with your own recent history and gives you one suggestion for the day.", label: "See how the app works", to: "/app" },
  related: ["what-your-body-does-while-you-sleep", "why-recovery-matters", "understanding-heart-rhythm-ecg"],
  marketing: {
    caption: "Your friend's HRV is 85. Yours is 42. That does not mean what you think it means. Heart rate variability is personal, and the only comparison that counts is you against you.",
    emailTeaser: "The most misread number in wearables, explained in five minutes, with no jargon.",
    hooks: ["Your heart is not a metronome, and that is good news.", "Stop comparing your HRV with anyone else's.", "A low HRV is usually not a warning. It is a summary of yesterday."],
    visual: "Animated line of uneven heartbeat intervals labeled in seconds, resolving into a single calm band marked 'your range'.",
  },
};
