import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/data/blog";
import { istDate, readingMinutes } from "@/data/blog";
import PhotoCreditBadge from "@/components/places/PhotoCreditBadge";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

// One post in the /blog list. The whole card is the link.
export default function BlogPostCard({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-border bg-surface transition-colors hover:bg-surface-2"
    >
      {post.image && (
        <div className="relative aspect-video w-full bg-surface-2">
          <Image
            src={post.image.src}
            alt={post.image.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
            priority={priority}
            className="object-cover"
          />
          <PhotoCreditBadge credit={post.image.credit} />
        </div>
      )}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wide text-primary-fg uppercase">{post.category}</p>
        <h2 className="mt-1 text-lg leading-snug font-extrabold group-hover:underline">{post.title}</h2>
        <p className="mt-1.5 line-clamp-3 text-[15px] leading-relaxed text-muted">{post.description}</p>
        <p className="mt-auto pt-3 text-sm text-muted">
          <time dateTime={post.publishedAt}>{dateFormat.format(istDate(post.publishedAt))}</time> ·{" "}
          {readingMinutes(post)} min read
        </p>
      </div>
    </Link>
  );
}
