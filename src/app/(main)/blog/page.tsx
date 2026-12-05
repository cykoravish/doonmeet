import JsonLd from "@/components/seo/JsonLd";
import PageHeader from "@/components/shared/PageHeader";
import BlogPostCard from "@/components/blog/BlogPostCard";
import { getAllPosts } from "@/data/blog";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Dehradun Blog: Local Guides, Day Trips & Tips",
  description:
    "Local guides to Dehradun from the DoonMeet team: day trips into the hills, things to do this weekend and practical tips from people who live here.",
  path: "/blog",
  keywords: ["Dehradun blog", "Dehradun travel guide", "things to do in Dehradun", "day trips from Dehradun"],
});

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-8 sm:px-6 sm:pt-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "DoonMeet Blog",
            url: absoluteUrl("/blog"),
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(`/blog/${p.slug}`),
              datePublished: p.publishedAt,
            })),
          },
        ]}
      />

      <PageHeader
        title="Dehradun Blog"
        description="Local guides, day trips and tips from people who live here."
      />

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {posts.map((post, i) => (
          <li key={post.slug}>
            <BlogPostCard post={post} priority={i === 0} />
          </li>
        ))}
      </ul>
    </div>
  );
}
