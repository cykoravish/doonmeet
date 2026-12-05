import Link from "next/link";
import { ChevronDown } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";

// Short intro + FAQ under the events list, so /events has real,
// server-rendered text for Google even on days with few events. It sits
// BELOW the list: on phones the events stay first. Answers are plain text so
// the visible copy and the FAQPage schema stay identical. Facts here are
// about DoonMeet itself only.
const FAQS = [
  {
    q: "How do I find events in Dehradun?",
    a: "Browse this page or filter by interest: Tech, Nature, Food, Photography, Sports or Arts. Each event shows the date, time and place, and you can RSVP in a couple of taps.",
  },
  {
    q: "Is DoonMeet free for events?",
    a: "Yes. Listing an event and RSVPing on DoonMeet is free. If a host charges for their own event, they mention it in the event details.",
  },
  {
    q: "Can I host my own event?",
    a: "Yes. With a free DoonMeet account, tap Host, add the details and your event goes live on this page for people across Dehradun.",
  },
  {
    q: "What kind of events happen here?",
    a: "Anything local: treks, chai meetups, workshops, photo walks, tech meetups and more. Kuch naya plan hai? Host it and Doon will show up.",
  },
];

export default function EventsAboutFaq() {
  return (
    <section aria-labelledby="events-about" className="mx-auto mt-12 max-w-3xl sm:mt-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <h2 id="events-about" className="text-xl font-extrabold sm:text-2xl">
        Things to do in Dehradun, planned by locals
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        DoonMeet is where Dehradun plans its weekends. Locals post treks, chai meetups, workshops and
        photo walks here, and anyone in the city can join in. Pick an event, tap RSVP and you&apos;re
        in. Want to meet people before the day? Say hi in the{" "}
        <Link href="/chat" className="font-medium text-primary-fg hover:underline">
          public chat
        </Link>{" "}
        or find your crowd in{" "}
        <Link href="/communities" className="font-medium text-primary-fg hover:underline">
          communities
        </Link>
        .
      </p>

      <h3 className="mt-6 mb-3 text-lg font-bold">Frequently asked questions</h3>
      <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-surface">
        {FAQS.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-semibold marker:hidden sm:px-5 [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown
                size={18}
                className="shrink-0 text-muted transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="px-4 pb-4 text-[15px] leading-relaxed text-muted sm:px-5">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
