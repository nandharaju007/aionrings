import type { BlogPost } from "@/content/blog/types";

export const BLOG_AUTHOR = "aiOn Editorial Team";

/** Minutes to read, at a calm 230 words per minute, never less than one. */
export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`|-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function formatPostDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function categorySlug(category: string): string {
  return category.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Hand-picked related posts first, then same-category posts, never the post itself. */
export function relatedPosts(post: BlogPost, all: BlogPost[], count = 3): BlogPost[] {
  const picked = post.related.map((s) => all.find((p) => p.slug === s)).filter((p): p is BlogPost => !!p);
  const rest = all.filter((p) => p.slug !== post.slug && !picked.includes(p) && p.category === post.category);
  const others = all.filter((p) => p.slug !== post.slug && !picked.includes(p) && !rest.includes(p));
  return [...picked, ...rest, ...others].filter((p) => p.slug !== post.slug).slice(0, count);
}
