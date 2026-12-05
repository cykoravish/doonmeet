import Link from "next/link";
import { ChevronDown, ShieldCheck } from "lucide-react";

// Plain text: the same answers go into the FAQPage schema on /chat.
export const CHAT_FAQS = [
  {
    q: "Is the Dehradun chat room free?",
    a: "Yes. Anyone can read the public chat, and posting needs a free DoonMeet account. There's no app to install, it works in your phone's browser.",
  },
  {
    q: "Who can see my messages?",
    a: "Everything in the public chat can be read by anyone who opens this page. Direct messages don't show up in the public chat. Our privacy policy explains how messages are stored and moderated.",
  },
  {
    q: "How do I meet people from the chat safely?",
    a: "Chat for a while first, meet in a busy public place like a cafe on Rajpur Road, and tell a friend where you're going. Never send money or OTPs to someone you met online, and report anyone who asks for them.",
  },
  {
    q: "Can I find events and groups here?",
    a: "Yes. Ask in the chat, browse upcoming events on DoonMeet, or join a community like Doon Foodies or Doon Nature Lovers to meet people who like the same things.",
  },
];

const RULES = [
  "Be kind. No abuse, threats, hate or bullying.",
  "No ads for escort or adult services, and no “call boy” job offers. DoonMeet blocks them, and most are scams anyway.",
  "Keep personal details private: no phone numbers, addresses or OTPs in the public chat.",
];

/**
 * The house-rules card at the top of the public chat history, with the
 * room's intro, rules and FAQ folded inside. Server-rendered, so search
 * engines get real text for /chat, and <details> opens without any JS.
 * Collapsed, it looks like the one-line rules card it replaced.
 */
export default function ChatAbout() {
  return (
    <details className="group mx-auto mb-3 max-w-md rounded-[14px] bg-primary-soft text-sm text-text">
      <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2.5 px-3.5 py-2.5 marker:hidden [&::-webkit-details-marker]:hidden">
        <ShieldCheck size={18} className="mt-px shrink-0 text-primary-fg" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          Be kind: everyone in Dehradun can read this chat. Tap someone&apos;s name to message them, or
          swipe a message to reply. <span className="font-semibold text-primary-fg">About &amp; rules</span>
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="mt-px shrink-0 text-primary-fg transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>

      <div className="flex flex-col gap-2 border-t border-border px-3.5 pt-3 pb-4 leading-relaxed">
        <h2 className="text-[15px] font-bold">About the Dehradun public chat</h2>
        <p>
          This is DoonMeet&apos;s free public chat room for Dehradun and the Doon Valley. People use it to ask
          for local tips, find company for a trek or a chai, and just talk to others in the city. Anyone can
          read it, and anyone with a free account can post.
        </p>

        <h3 className="mt-1 text-sm font-bold">Chat rules</h3>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
          <li>
            No spam. Business promotion goes in{" "}
            <Link href="/dehradun/local-business" className="font-semibold text-primary-fg underline">
              Local businesses
            </Link>
            .
          </li>
          <li>
            See something wrong? Tap the person&apos;s name and choose Report. When several members report
            someone, they&apos;re muted from the public chat automatically.
          </li>
        </ul>

        <h3 className="mt-1 text-sm font-bold">Questions</h3>
        <dl className="flex flex-col gap-2">
          {CHAT_FAQS.map((faq) => (
            <div key={faq.q}>
              <dt className="font-semibold">{faq.q}</dt>
              <dd>{faq.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-1">
          Looking for plans? See{" "}
          <Link href="/events" className="font-semibold text-primary-fg underline">
            events in Dehradun
          </Link>
          ,{" "}
          <Link href="/communities" className="font-semibold text-primary-fg underline">
            communities
          </Link>{" "}
          and our{" "}
          <Link href="/blog" className="font-semibold text-primary-fg underline">
            local guides
          </Link>
          .
        </p>
      </div>
    </details>
  );
}
