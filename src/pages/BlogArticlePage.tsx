import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Check, Facebook, Link2, Linkedin, Mail, Twitter } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import NotFound from "@/pages/NotFound";
import { BLOG_POSTS } from "@/content/blog";
import { BLOG_AUTHOR, categorySlug, formatPostDate, readingMinutes, relatedPosts } from "@/lib/blog";

const SITE = "https://www.aionrings.com";

function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const item = "flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink-soft transition-colors hover:border-ink hover:text-ink";
  return (
    <div className="flex items-center gap-2">
      <span className="mr-2 text-[11px] uppercase tracking-[0.24em] text-ink-muted">Share</span>
      <button
        type="button"
        aria-label={copied ? "Link copied" : "Copy link"}
        className={item}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt("Copy this link", url);
          }
        }}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      </button>
      <a className={item} aria-label="Share on LinkedIn" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}>
        <Linkedin className="h-4 w-4" />
      </a>
      <a className={item} aria-label="Share on X" target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`}>
        <Twitter className="h-4 w-4" />
      </a>
      <a className={item} aria-label="Share on Facebook" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>
        <Facebook className="h-4 w-4" />
      </a>
      <a className={item} aria-label="Share by email" href={`mailto:?subject=${t}&body=${u}`}>
        <Mail className="h-4 w-4" />
      </a>
    </div>
  );
}

export default function BlogArticlePage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return <NotFound />;

  const path = `/blog/${post.slug}`;
  const url = `${SITE}${path}`;
  const minutes = readingMinutes(post.body);
  const related = relatedPosts(post, BLOG_POSTS);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SEO
        title={post.seo.title}
        description={post.seo.description}
        path={path}
        image={post.image}
        type="article"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.seo.description,
            image: post.image.startsWith("http") ? post.image : `${SITE}${post.image}`,
            datePublished: post.publishedAt,
            dateModified: post.publishedAt,
            articleSection: post.category,
            keywords: [post.seo.primary, ...post.seo.secondary].join(", "),
            mainEntityOfPage: url,
            author: { "@type": "Organization", name: BLOG_AUTHOR, url: `${SITE}/blog` },
            publisher: { "@type": "Organization", name: "aiOn Health Science LLC", url: SITE },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: url },
            ],
          },
        ]}
      />
      <Header />
      <main className="pt-32 pb-24">
        <article>
          <header className="mx-auto max-w-3xl px-6 text-center">
            <nav aria-label="Breadcrumb" className="text-[12px] text-ink-muted">
              <Link to="/blog" className="underline-offset-4 hover:underline">
                Insights
              </Link>
              <span className="mx-2">/</span>
              <Link to={`/blog?category=${categorySlug(post.category)}`} className="underline-offset-4 hover:underline">
                {post.category}
              </Link>
            </nav>
            <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.32em] text-primary">{post.format}</p>
            <h1 className="mt-5 font-editorial text-4xl font-light leading-[1.08] tracking-tight text-ink md:text-6xl">
              {post.title}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[18px] font-light leading-relaxed text-ink-soft md:text-xl">{post.dek}</p>
            <p className="mt-8 text-[13px] text-ink-muted">
              By the {BLOG_AUTHOR} · <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time> · {minutes} min read
            </p>
          </header>

          <figure className="mx-auto mt-12 max-w-5xl px-6">
            <img
              src={post.image}
              alt={post.imageAlt}
              className="aspect-[16/9] w-full rounded-[28px] object-cover"
            />
          </figure>

          <div className="mx-auto mt-14 max-w-[680px] px-6">
            <div className="blog-body">
              <ReactMarkdown
                components={{
                  a: ({ href = "", children }) =>
                    href.startsWith("/") ? (
                      <Link to={href}>{children}</Link>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                }}
              >
                {post.body}
              </ReactMarkdown>
            </div>

            {post.sources.length > 0 && (
              <section aria-labelledby="sources-heading" className="mt-14 border-t border-border pt-8">
                <h2 id="sources-heading" className="text-[11px] font-medium uppercase tracking-[0.28em] text-ink-muted">
                  Sources and further reading
                </h2>
                <ul className="mt-4 space-y-2">
                  {post.sources.map((s) => (
                    <li key={s.url} className="text-[14px] leading-relaxed text-ink-soft">
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p className="mt-10 text-[13px] leading-relaxed text-ink-muted">
              aiOn products are intended for general wellness and are not medical devices. They are not intended to
              diagnose, treat, cure or prevent any disease. This article is for general information and is not medical
              advice. Please speak with a qualified healthcare professional about any health concern.
            </p>

            <div className="mt-10 border-t border-border pt-8">
              <Share url={url} title={post.title} />
            </div>

            <aside className="mt-14 rounded-3xl border border-border bg-white p-8 text-center md:p-10">
              <h2 className="font-editorial text-2xl font-light text-ink md:text-3xl">{post.cta.heading}</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">{post.cta.text}</p>
              <Link
                to={post.cta.to}
                className="mt-6 inline-flex items-center justify-center rounded-full border border-ink px-8 py-3 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                {post.cta.label}
              </Link>
            </aside>
          </div>
        </article>

        <section aria-labelledby="related-heading" className="mx-auto mt-24 max-w-[1200px] border-t border-border px-6 pt-14">
          <h2 id="related-heading" className="text-[11px] font-medium uppercase tracking-[0.32em] text-ink-muted">
            Keep reading
          </h2>
          <div className="mt-8 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <Link key={p.slug} to={`/blog/${p.slug}`} className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-canvas-alt">
                  <img src={p.image} alt={p.imageAlt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-primary">{p.category}</p>
                <h3 className="mt-3 font-editorial text-2xl font-light leading-[1.15] text-ink">{p.title}</h3>
                <p className="mt-3 text-[12px] text-ink-muted">{readingMinutes(p.body)} min read</p>
              </Link>
            ))}
          </div>
          <div className="mt-20">
            <NewsletterSignup source={path} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
