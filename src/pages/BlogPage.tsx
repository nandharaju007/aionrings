import { Link, useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { BLOG_POSTS } from "@/content/blog";
import { BLOG_CATEGORIES, type BlogPost } from "@/content/blog/types";
import { BLOG_AUTHOR, categorySlug, formatPostDate, readingMinutes } from "@/lib/blog";

const SITE = "https://www.aionrings.com";

function Meta({ post }: { post: BlogPost }) {
  return (
    <p className="text-[12px] text-ink-muted">
      {formatPostDate(post.publishedAt)} · {readingMinutes(post.body)} min read
    </p>
  );
}

function Card({ post, large = false }: { post: BlogPost; large?: boolean }) {
  return (
    <article className="group">
      <Link to={`/blog/${post.slug}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 rounded-2xl">
        <div className={`overflow-hidden rounded-2xl bg-canvas-alt ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          <img
            src={post.image}
            alt={post.imageAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-primary">{post.category}</p>
        <h3 className={`mt-3 font-editorial font-light leading-[1.15] text-ink ${large ? "text-3xl md:text-4xl" : "text-2xl"}`}>
          {post.title}
        </h3>
        <p className={`mt-3 leading-relaxed text-ink-soft ${large ? "text-[16px]" : "text-[14px]"}`}>{post.dek}</p>
        <div className="mt-4">
          <Meta post={post} />
        </div>
      </Link>
    </article>
  );
}

export default function BlogPage() {
  const [params, setParams] = useSearchParams();
  const active = BLOG_CATEGORIES.find((c) => categorySlug(c) === params.get("category")) ?? null;
  const used = BLOG_CATEGORIES.filter((c) => BLOG_POSTS.some((p) => p.category === c));
  const visible = active ? BLOG_POSTS.filter((p) => p.category === active) : BLOG_POSTS;
  const lead = !active ? BLOG_POSTS.find((p) => p.featured) ?? BLOG_POSTS[0] : null;
  const picks = !active ? BLOG_POSTS.filter((p) => p.featured && p !== lead).slice(0, 2) : [];
  const rest = visible.filter((p) => p !== lead && !picks.includes(p));

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SEO
        title="aiOn Insights: Sleep, Recovery, Heart and Wearable Technology"
        description="The aiOn journal. Considered writing on sleep, recovery, heart rhythm, stress and the wearable technology that helps you understand your body."
        path="/blog"
        image="/og-image.jpg"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "aiOn Insights",
          url: `${SITE}/blog`,
          publisher: { "@type": "Organization", name: "aiOn Health Science LLC" },
          blogPost: BLOG_POSTS.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: `${SITE}/blog/${p.slug}`,
            datePublished: p.publishedAt,
          })),
        }}
      />
      <Header />
      <main className="pt-32 pb-24">
        <div className="mx-auto max-w-[1200px] px-6">
          <header className="max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-primary">Blog & Insights</p>
            <h1 className="mt-5 font-editorial text-5xl font-light leading-[1.02] tracking-tight text-ink md:text-7xl">
              The aiOn journal.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              Considered writing on sleep, recovery, the heart, and the quiet technology that helps you understand your
              own body a little better.
            </p>
          </header>

          <nav aria-label="Article categories" className="mt-12 border-y border-border py-4">
            <ul className="-mx-1 flex gap-1 overflow-x-auto md:flex-wrap">
              <li>
                <button
                  type="button"
                  onClick={() => setParams({}, { replace: true })}
                  aria-pressed={!active}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition-colors ${!active ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink"}`}
                >
                  All
                </button>
              </li>
              {used.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => setParams({ category: categorySlug(c) }, { replace: true })}
                    aria-pressed={active === c}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition-colors ${active === c ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink"}`}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {lead && (
            <section aria-label="Featured" className="mt-12 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
              <Card post={lead} large />
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:border-border lg:pl-12">
                {picks.map((p) => (
                  <Card key={p.slug} post={p} />
                ))}
              </div>
            </section>
          )}

          <section aria-label={active ?? "Latest articles"} className={lead ? "mt-20 border-t border-border pt-14" : "mt-12"}>
            {lead && <h2 className="text-[11px] font-medium uppercase tracking-[0.32em] text-ink-muted">Latest</h2>}
            <div className={`grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 ${lead ? "mt-8" : ""}`}>
              {rest.map((p) => (
                <Card key={p.slug} post={p} />
              ))}
            </div>
          </section>

          <div className="mt-24">
            <NewsletterSignup source="/blog" />
          </div>

          <p className="mx-auto mt-12 max-w-2xl text-center text-[12px] leading-relaxed text-ink-muted">
            Written by the {BLOG_AUTHOR}. aiOn products are intended for general wellness and are not medical devices.
            Nothing here is medical advice.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
