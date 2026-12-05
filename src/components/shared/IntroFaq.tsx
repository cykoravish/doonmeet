import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";

export interface IntroFaqItem {
  q: string;
  /** Plain text: it's shown on the page and goes into the FAQPage schema as-is. */
  a: string;
}

interface IntroFaqProps {
  /** Used for aria-labelledby; must be unique on the page. */
  id: string;
  heading: string;
  intro: ReactNode;
  faqs: IntroFaqItem[];
}

// Short intro + FAQ for list pages (/events, /places), placed BELOW the list
// so phones still see the content first. Gives the page real, server-rendered
// text for Google, and the FAQ doubles as FAQPage schema.
export default function IntroFaq({ id, heading, intro, faqs }: IntroFaqProps) {
  return (
    <section aria-labelledby={id} className="mx-auto mt-12 max-w-3xl sm:mt-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <h2 id={id} className="text-xl font-extrabold sm:text-2xl">
        {heading}
      </h2>
      <div className="mt-2 flex flex-col gap-3 text-[15px] leading-relaxed text-muted">{intro}</div>

      <h3 className="mt-6 mb-3 text-lg font-bold">Frequently asked questions</h3>
      <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-surface">
        {faqs.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-semibold marker:hidden sm:px-5 [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown
                size={18}
                className="shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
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
