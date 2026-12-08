import { describe, expect, it } from "vitest";
import { BLOG_POSTS } from "@/content/blog";
import { readingMinutes, relatedPosts } from "@/lib/blog";

const ROUTES = ["/ring", "/app", "/preorder", "/sizing-kit", "/size-chart", "/faq", "/contact", "/privacy-policy", "/blog",
  "/smart-ring-guide/sleep-tracking-ring", "/smart-ring-guide/recovery-ring", "/smart-ring-guide/stress-tracking-ring"];
const BANNED = /revolutionary|groundbreaking|transformative|seamless|unlock|empower|delve|game-changer|fast-paced world|ever-evolving|—|diagnose|\bdetect|\btreat|clinical|medical-grade|waterproof|monitor your condition|seven days|100 m|vitality score/i;

describe("blog library", () => {
  it("has unique slugs and working internal links", () => {
    const slugs = BLOG_POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const known = new Set([...ROUTES, ...slugs.map((s) => `/blog/${s}`)]);
    for (const p of BLOG_POSTS) {
      const links = [...p.body.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);
      for (const l of [...links, p.cta.to]) expect(known.has(l), `${p.slug} links to ${l}`).toBe(true);
      for (const r of p.related) expect(slugs, `${p.slug} related ${r}`).toContain(r);
    }
  });

  it("keeps search titles and descriptions within display limits", () => {
    for (const p of BLOG_POSTS) {
      expect(p.seo.title.length, p.slug).toBeLessThanOrEqual(60);
      expect(p.seo.description.length, p.slug).toBeLessThanOrEqual(160);
      expect(p.seo.description.length, p.slug).toBeGreaterThanOrEqual(110);
    }
  });

  it("avoids the phrases the editorial brief bans", () => {
    for (const p of BLOG_POSTS) {
      const text = [p.title, p.dek, p.body, p.marketing.caption, p.marketing.emailTeaser, ...p.marketing.hooks].join("\n");
      expect(text.match(BANNED)?.[0], p.slug).toBeUndefined();
    }
  });

  it("only cites https sources", () => {
    for (const p of BLOG_POSTS) for (const s of p.sources) expect(s.url.startsWith("https://")).toBe(true);
  });

  it("rounds reading time and never returns the post as its own related article", () => {
    expect(readingMinutes("word ".repeat(460))).toBe(2);
    expect(readingMinutes("short")).toBe(1);
    for (const p of BLOG_POSTS) expect(relatedPosts(p, BLOG_POSTS).map((r) => r.slug)).not.toContain(p.slug);
  });
});
