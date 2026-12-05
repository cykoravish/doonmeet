import Link from "next/link";
import IntroFaq from "@/components/shared/IntroFaq";

// Intro + FAQ under the events list, so /events has real text for Google even
// on days with few events. Facts here are about DoonMeet itself only.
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

const linkClass = "font-medium text-primary-fg hover:underline";

export default function EventsAboutFaq() {
  return (
    <IntroFaq
      id="events-about"
      heading="Things to do in Dehradun, planned by locals"
      faqs={FAQS}
      intro={
        <p>
          DoonMeet is where Dehradun plans its weekends. Locals post treks, chai meetups, workshops and photo walks
          here, and anyone in the city can join in. Pick an event, tap RSVP and you&apos;re in. Want to meet people
          before the day? Say hi in the{" "}
          <Link href="/chat" className={linkClass}>
            public chat
          </Link>{" "}
          or find your crowd in{" "}
          <Link href="/communities" className={linkClass}>
            communities
          </Link>
          . Looking for ideas? Read our{" "}
          <Link href="/blog/things-to-do-in-dehradun" className={linkClass}>
            local list of things to do in Dehradun
          </Link>
          .
        </p>
      }
    />
  );
}
