import { Mountain } from "lucide-react";

/** Small "Founder" pill for the person who made DoonMeet (see lib/owner.ts). */
export default function FounderBadge({ size = "md", className = "" }: { size?: "sm" | "md"; className?: string }) {
  const sizeClass = size === "sm" ? "h-5 gap-0.5 px-1.5 text-[11px]" : "h-7 gap-1 px-2.5 text-[13px]";
  return (
    <span
      title="Made DoonMeet"
      className={`inline-flex shrink-0 items-center rounded-full bg-primary-soft align-middle font-semibold text-primary-fg ${sizeClass} ${className}`}
    >
      <Mountain size={size === "sm" ? 11 : 14} aria-hidden="true" />
      Founder
    </span>
  );
}
