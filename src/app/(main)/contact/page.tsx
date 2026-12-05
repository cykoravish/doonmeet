import Link from "next/link";
import { Flag, Mail, MessageCircleHeart, Scale } from "lucide-react";
import { getSessionUser } from "@/lib/getSessionUser";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { GRIEVANCE_OFFICER } from "@/lib/legal";
import { isContactTopic } from "@/lib/contactShared";
import JsonLd from "@/components/seo/JsonLd";
import ContactForm from "@/components/contact/ContactForm";
import InstagramLink from "@/components/social/InstagramLink";
import InstagramGlyph from "@/components/social/InstagramGlyph";
import { INSTAGRAM } from "@/lib/social";

export const metadata = pageMetadata({
  title: "Contact us",
  description:
    "Questions, problems or ideas about DoonMeet? Send us a message — we read every one and reply by email.",
  path: "/contact",
});

interface ContactPageProps {
  /** ?topic=payment preselects a topic; ?from=support says where the link was. */
  searchParams: Promise<{ topic?: string; from?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [{ topic, from }, user] = await Promise.all([searchParams, getSessionUser()]);

  return (
    <div className="mx-auto max-w-xl px-4 pt-3 pb-10 sm:px-6 sm:pt-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: `Contact ${SITE_NAME}`,
            url: absoluteUrl("/contact"),
            mainEntity: {
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              email: GRIEVANCE_OFFICER.email,
            },
          },
        ]}
      />

      <header className="mb-5">
        <p className="mb-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-sm font-semibold text-primary-fg">
          <MessageCircleHeart size={15} aria-hidden="true" />
          We read every message
        </p>
        <h1 className="text-[28px] leading-tight font-extrabold sm:text-4xl">Contact us</h1>
        <p className="mt-1 text-[15px] text-muted sm:text-base">
          A question, a problem, or an idea for DoonMeet? Write to us below — we reply by email,
          usually within a few days.
        </p>
      </header>

      <section
        aria-label="Contact form"
        className="rounded-[24px] border border-border bg-surface p-5"
      >
        <ContactForm
          defaultTopic={isContactTopic(topic) ? topic : null}
          defaultName={user?.name ?? ""}
          defaultEmail={user?.email ?? ""}
          source={typeof from === "string" ? from.slice(0, 40) : null}
        />
      </section>

      <section aria-labelledby="other-ways" className="mt-8">
        <h2 id="other-ways" className="mb-3 text-lg font-extrabold">
          Other ways to reach us
        </h2>
        <ul className="flex flex-col gap-2">
          <li className="flex items-start gap-3 rounded-[16px] bg-surface-2 p-3.5 text-[15px]">
            <InstagramGlyph size={19} className="mt-0.5 shrink-0 text-primary-fg" />
            <span>
              <strong className="font-semibold">On Instagram?</strong> Send us a DM at{" "}
              <InstagramLink placement="contact" className="font-semibold text-primary-fg underline">
                {INSTAGRAM.label}
              </InstagramLink>
              , or follow along for Doon updates.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-[16px] bg-surface-2 p-3.5 text-[15px]">
            <Flag size={19} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Someone bothering you?</strong> Use{" "}
              <strong>Report</strong> on their profile, post or message — it reaches us fastest and
              keeps the evidence.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-[16px] bg-surface-2 p-3.5 text-[15px]">
            <Scale size={19} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Formal complaint?</strong> See{" "}
              <Link href="/grievance" className="font-semibold text-primary-fg underline">
                Grievance Redressal
              </Link>{" "}
              for our Grievance Officer and timelines.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-[16px] bg-surface-2 p-3.5 text-[15px]">
            <Mail size={19} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Prefer email?</strong> Write to{" "}
              <a
                href={`mailto:${GRIEVANCE_OFFICER.email}`}
                className="font-semibold break-all text-primary-fg underline"
              >
                {GRIEVANCE_OFFICER.email}
              </a>
              .
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
