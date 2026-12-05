import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { getAllPosts, readingMinutes } from "@/data/blog";
import SectionHeader from "./SectionHeader";

// Latest blog posts on the home page: text-only rows (no images) so the home
// page stays light on slow phones, while Google sees the home page linking
// straight to the guides.
export default function LatestGuides({ limit = 3 }: { limit?: number }) {
  const posts = getAllPosts().slice(0, limit);
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="home-guides">
      <SectionHeader id="home-guides" title="Dehradun guides" href="/blog" />
      <ul className="flex flex-col gap-2">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="flex items-center gap-3 rounded-[16px] border border-border bg-surface p-3.5 transition-colors hover:bg-surface-2"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary-fg">
                <BookOpen size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-semibold text-text">{post.title}</span>
                <span className="block text-[13px] text-muted">
                  {post.category} · {readingMinutes(post)} min read
                </span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
