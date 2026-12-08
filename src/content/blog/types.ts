export const BLOG_CATEGORIES = [
  "Brand & Innovation",
  "Wellness & Lifestyle",
  "Sleep & Recovery",
  "Heart & Rhythm",
  "Fitness & Performance",
  "AI & Technology",
  "Product Education",
  "Comparisons",
  "Women's Wellness",
  "Everyday Wellness",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export type BlogPost = {
  slug: string;
  title: string;
  /** One-sentence standfirst shown under the headline and on cards. */
  dek: string;
  category: BlogCategory;
  format: "Feature" | "Guide" | "Explainer" | "Perspective";
  /** ISO date, YYYY-MM-DD. */
  publishedAt: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  seo: {
    title: string;
    description: string;
    primary: string;
    secondary: string[];
    longTail: string[];
    intent: string;
    audience: string;
  };
  /** Markdown. Internal links start with "/". */
  body: string;
  sources: { label: string; url: string }[];
  cta: { heading: string; text: string; label: string; to: string };
  related: string[];
  /** Repurposing kit, exported to the launch document; never rendered on the site. */
  marketing: { caption: string; emailTeaser: string; hooks: [string, string, string]; visual: string };
};
