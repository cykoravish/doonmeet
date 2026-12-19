import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin, Star } from "lucide-react";
import type { FeaturedEvent } from "@/lib/events";
import { eventShortDate, eventTime } from "@/lib/dates";

// "2026-12-20" in Dehradun time, for comparing calendar days.
const istDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

/** "Happening now", "Today", "Tomorrow" or "Sun, 20 Dec", always in IST. */
function whenLabel(date: string, now = new Date()): string {
  if (new Date(date).getTime() <= now.getTime()) return "Happening now";
  const day = istDay.format(new Date(date));
  if (day === istDay.format(now)) return "Today";
  if (day === istDay.format(new Date(now.getTime() + 24 * 60 * 60 * 1000))) return "Tomorrow";
  return eventShortDate(date);
}

// The event an admin is promoting, shown at the top of Home and /events.
// One static card: no animation, one small image.
export default function FeaturedEventCard({ event }: { event: FeaturedEvent }) {
  const place = event.location.name || event.location.address || "Dehradun";

  return (
    <section aria-label="Featured event">
      <Link
        href={`/events/${event.slug}`}
        className="flex items-center gap-3.5 rounded-[22px] border-2 border-accent bg-accent-soft p-3.5 transition-colors hover:bg-surface-2"
      >
        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[16px] bg-surface text-accent-fg sm:h-24 sm:w-24">
          {event.banner ? (
            <Image src={event.banner} alt="" fill sizes="96px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <CalendarDays size={32} strokeWidth={1.5} />
            </span>
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-xs font-bold tracking-wide text-accent-fg uppercase">
            <Star size={13} className="shrink-0 fill-current" aria-hidden="true" />
            Featured · {whenLabel(event.date)}
          </span>
          <span className="mt-0.5 line-clamp-2 block text-[17px] leading-snug font-bold text-text">{event.title}</span>
          <span className="mt-1 block text-sm text-muted">
            <time dateTime={event.date}>
              {eventShortDate(event.date)} · {eventTime(event.date)}
            </time>
          </span>
          <span className="flex items-center gap-1 truncate text-sm text-muted">
            <MapPin size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{place}</span>
          </span>
        </span>

        <ArrowRight size={20} className="shrink-0 text-accent-fg" aria-hidden="true" />
      </Link>
    </section>
  );
}
