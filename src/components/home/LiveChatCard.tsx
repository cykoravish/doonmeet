import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { OWNER_USER_ID } from "@/lib/owner";

interface LiveChatCardProps {
  onlineCount: number;
  /** Owner counts as online — show a direct "Message Doon Meet" button. */
  ownerOnline: boolean;
}

// Static ridge silhouette — one tiny inline SVG, no image request.
function Ridge() {
  return (
    <svg
      viewBox="0 0 390 80"
      className="pointer-events-none absolute right-0 bottom-0 h-16 w-[120%] max-w-none opacity-15"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 80 L60 30 L95 52 L160 6 L215 48 L250 28 L330 70 L390 40 L390 80 Z"
        className="fill-on-primary"
      />
    </svg>
  );
}

export default function LiveChatCard({ onlineCount, ownerOnline }: LiveChatCardProps) {
  // onlineCount never includes the viewer (lib/home.ts).
  const headline =
    onlineCount === 1
      ? "1 person is online right now"
      : onlineCount > 1
        ? `${onlineCount} people are online right now`
        : "Say hi to Dehradun — the public chat is open";

  return (
    <div className="relative overflow-hidden rounded-[22px] bg-primary p-5 text-on-primary">
      <Ridge />
      <span className="relative flex items-center gap-2 text-sm font-semibold">
        <span className="h-2.5 w-2.5 rounded-full bg-on-primary ring-4 ring-on-primary/25" aria-hidden="true" />
        Live in public chat
      </span>
      <p className="relative mt-2 max-w-[17rem] font-display text-[22px] leading-snug font-bold">{headline}</p>
      <div className="relative mt-4 flex flex-wrap gap-2">
        <Link
          href="/chat"
          className="inline-flex h-11 items-center gap-1.5 rounded-[14px] bg-on-primary px-4 text-[15px] font-bold text-primary transition-opacity hover:opacity-90"
        >
          Join chat
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        {ownerOnline && (
          // Guests land on the "sign up to message" screen, then the DM.
          <Link
            href={`/chat?dm=${OWNER_USER_ID}`}
            className="inline-flex h-11 items-center gap-1.5 rounded-[14px] border border-on-primary/40 px-4 text-[15px] font-bold text-on-primary transition-colors hover:bg-on-primary/10"
          >
            <MessageCircle size={17} aria-hidden="true" />
            Message Doon Meet
          </Link>
        )}
      </div>
    </div>
  );
}
