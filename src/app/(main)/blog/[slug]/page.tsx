import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import BackLink from "@/components/shared/BackLink";
import JsonLd from "@/components/seo/JsonLd";
import BlogText from "@/components/blog/BlogText";
import ShareButton from "@/components/events/ShareButton";
import { getAllPosts, getPost, getRelatedPosts, istDate, readingMinutes } from "@/data/blog";
import { SITE_NAME, SITE_URL, absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

// Posts live in code: rendering a post needs no database call, and any slug
// that isn't a known post is a plain 404. (The (main) layout reads the login
// cookie, so pages still render per request like the rest of the site.)
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Post Not Found", robots: { index: false, follow: false } };

  return pageMetadata({
    title: post.seoTitle,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.image?.src ?? null,
    type: "article",
    keywords: post.keywords,
  });
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = absoluteUrl(`/blog/${post.slug}`);
  const updated = post.updatedAt !== post.publishedAt;
  const related = getRelatedPosts(post);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    inLanguage: "en-IN",
    datePublished: istDate(post.publishedAt).toISOString(),
    dateModified: istDate(post.updatedAt).toISOString(),
    ...(post.image && {
      image: post.image.credit
        ? {
            "@type": "ImageObject",
            contentUrl: absoluteUrl(post.image.src),
            creditText: `${post.image.credit.author} via Wikimedia Commons`,
            ...(post.image.credit.licenseUrl && { license: post.image.credit.licenseUrl }),
            acquireLicensePage: post.image.credit.sourceUrl,
          }
        : absoluteUrl(post.image.src),
    }),
    author: { "@type": "Organization", name: `${SITE_NAME} Team`, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: absoluteUrl("/doonmeet-light.png") },
    },
    keywords: post.keywords.join(", "),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-3 pb-10 sm:px-6 sm:pt-6">
      <JsonLd
        data={[
          articleJsonLd,
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          ...(post.faqs.length > 0 ? [faqJsonLd] : []),
        ]}
      />

      <BackLink href="/blog" label="All posts" />

      <article>
        <header>
          <p className="text-xs font-bold tracking-wide text-primary-fg uppercase">{post.category}</p>
          <h1 className="mt-1 text-[28px] leading-tight font-extrabold sm:text-4xl">{post.title}</h1>
          <p className="mt-2 text-sm text-muted">
            By {SITE_NAME} Team ·{" "}
            {updated && "Updated "}
            <time dateTime={post.updatedAt}>{dateFormat.format(istDate(post.updatedAt))}</time> ·{" "}
            {readingMinutes(post)} min read
          </p>
          <div className="mt-3 flex">
            <ShareButton title={post.title} url={url} label="Share" variant="compact" />
          </div>
        </header>

        {post.image && (
          <figure className="mt-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-surface-2">
              <Image
                src={post.image.src}
                alt={post.image.alt}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                priority
                className="object-cover"
              />
            </div>
            {post.image.credit && (
              // Required by the photo's license (CC BY / BY-SA): author, license, source.
              <figcaption className="mt-1.5 text-right text-xs text-muted">
                Photo:{" "}
                <a
                  href={post.image.credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline hover:text-text"
                >
                  {post.image.credit.author}
                </a>
                ,{" "}
                {post.image.credit.licenseUrl ? (
                  <a
                    href={post.image.credit.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow license"
                    className="underline hover:text-text"
                  >
                    {post.image.credit.license}
                  </a>
                ) : (
                  post.image.credit.license
                )}
                , via Wikimedia Commons (resized)
              </figcaption>
            )}
          </figure>
        )}

        <div className="mt-6 flex flex-col gap-3 text-[17px] leading-relaxed text-text">
          {post.intro.map((para, i) => (
            <p key={i}>
              <BlogText text={para} />
            </p>
          ))}
        </div>

        {post.sections.map((section, s) => (
          <section key={section.heading} aria-labelledby={`blog-section-${s}`} className="mt-8">
            <h2 id={`blog-section-${s}`} className="mb-2 text-xl font-extrabold sm:text-2xl">
              {section.heading}
            </h2>
            <div className="flex flex-col gap-3 text-[16px] leading-relaxed text-text">
              {section.blocks.map((block, i) =>
                typeof block === "string" ? (
                  <p key={i}>
                    <BlogText text={block} />
                  </p>
                ) : (
                  <ul key={i} className="flex list-disc flex-col gap-2 pl-5 marker:text-primary-fg">
                    {block.list.map((item, j) => (
                      <li key={j}>
                        <BlogText text={item} />
                      </li>
                    ))}
                  </ul>
                )
              )}
            </div>
          </section>
        ))}

        {post.faqs.length > 0 && (
          <section aria-labelledby="blog-faq-title" className="mt-10">
            <h2 id="blog-faq-title" className="mb-3 text-xl font-extrabold sm:text-2xl">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-surface">
              {post.faqs.map((faq) => (
                <details key={faq.q} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-semibold marker:hidden sm:px-5 [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    />
                  </summary>
                  <p className="px-4 pb-4 text-[15px] leading-relaxed text-muted sm:px-5">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Most of these guides travel by WhatsApp: make sharing the last step. */}
        <div className="mt-8 sm:max-w-xs">
          <ShareButton title={post.title} url={url} label="Share this guide" />
        </div>

        {updated && (
          <p className="mt-6 text-sm text-muted">
            First published:{" "}
            <time dateTime={post.publishedAt}>{dateFormat.format(istDate(post.publishedAt))}</time>
          </p>
        )}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="blog-related-title" className="mt-10">
          <h2 id="blog-related-title" className="mb-3 text-xl font-extrabold sm:text-2xl">
            More Dehradun guides
          </h2>
          <ul className="flex flex-col gap-2">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="flex items-center gap-3 rounded-[16px] border border-border bg-surface p-3.5 transition-colors hover:bg-surface-2"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary-fg">
                    <BookOpen size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-snug font-semibold text-text">{p.title}</span>
                    <span className="block text-[13px] text-muted">{p.category}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
