import Link from "next/link";
import { ownSitePath, splitLinks } from "@/lib/linkify";

interface MessageTextProps {
  content: string;
  isOwn: boolean;
  /** A link to another website was tapped: the chat window asks first (LinkWarningSheet). */
  onOpenLink: (href: string) => void;
}

/**
 * The words of a chat message, with web links you can tap. Used by both the
 * public chat and DMs. DoonMeet links open right here (a voice call keeps
 * going); for any other website the chat window shows a short warning first.
 */
export default function MessageText({ content, isOwn, onOpenLink }: MessageTextProps) {
  const className = `font-medium underline underline-offset-2 ${isOwn ? "text-on-primary" : "text-primary-fg"}`;

  return splitLinks(content).map((part, i) => {
    if (part.type === "text") return part.text;

    const path = ownSitePath(part.href);
    if (path) {
      return (
        <Link key={i} href={path} prefetch={false} draggable={false} className={className}>
          {part.text}
        </Link>
      );
    }
    return (
      // Written by members: search engines get no signal from it, and the
      // other site can't see or control this tab.
      <a
        key={i}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        draggable={false}
        onClick={(e) => {
          // Ctrl / Cmd / Shift + click: they asked for a new tab themselves.
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          onOpenLink(part.href);
        }}
        className={className}
      >
        {part.text}
      </a>
    );
  });
}
