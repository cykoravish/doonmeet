import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { PlaceGuide as Guide } from "@/data/placeGuides";

// "[label](/path)" → an internal <Link>. Only site paths (starting with "/")
// are turned into links; everything else stays plain text that React escapes.
function GuideText({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]\((\/[^)\s]*)\)/g);
  const out = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    if (i + 2 < parts.length) {
      out.push(
        <Link key={i} href={parts[i + 2]} className="font-medium text-primary-fg hover:underline">
          {parts[i + 1]}
        </Link>
      );
    }
  }
  return <>{out}</>;
}

const updatedFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

// Server-rendered local guide under a place's highlights: real, readable
// content for people and for Google. The FAQPage schema is added by the page.
export default function PlaceGuide({ guide }: { guide: Guide }) {
  return (
    <div className="flex flex-col gap-7">
      {guide.sections.map((section, s) => (
        <section key={section.heading} aria-labelledby={`place-guide-${s}`}>
          <h2 id={`place-guide-${s}`} className="mb-2 text-xl font-extrabold">
            {section.heading}
          </h2>
          <div className="flex flex-col gap-3 text-[16px] leading-relaxed text-text">
            {section.paragraphs.map((paragraph, i) => (
              <p key={i}>
                <GuideText text={paragraph} />
              </p>
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="place-faq-title">
        <h2 id="place-faq-title" className="mb-3 text-xl font-extrabold">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-surface">
          {guide.faqs.map((faq) => (
            <details key={faq.q} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-semibold marker:hidden sm:px-5 [&::-webkit-details-marker]:hidden">
                {faq.q}
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="px-4 pb-4 text-[15px] leading-relaxed text-muted sm:px-5">{faq.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Last updated:{" "}
          <time dateTime={guide.updatedAt}>{updatedFormat.format(new Date(`${guide.updatedAt}T00:00:00+05:30`))}</time>
        </p>
      </section>
    </div>
  );
}
