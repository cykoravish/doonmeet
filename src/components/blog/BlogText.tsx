import Link from "next/link";
import type { ReactNode } from "react";

// Renders a blog paragraph or list item. Understands **bold** and
// [label](/path) (site-internal links only), including a link inside bold. Everything else is plain text
// that React escapes, so no HTML from the content is ever injected.
const TOKEN = /\*\*(.+?)\*\*|\[([^\]]+)\]\((\/[^)\s]*)\)/g;

export default function BlogText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    if (m[1] !== undefined) {
      // Bold text may contain a link ("**1. [FRI](/places/fri).**"), so
      // render its inside with the same rules.
      out.push(
        <strong key={start} className="font-semibold text-text">
          <BlogText text={m[1]} />
        </strong>
      );
    } else {
      out.push(
        <Link key={start} href={m[3]} className="font-medium text-primary-fg underline-offset-2 hover:underline">
          {m[2]}
        </Link>
      );
    }
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
