import Link from "next/link";
import { ArrowUpRight, CircleCheck, Clock, XCircle } from "lucide-react";
import { settleSupportOrder, type SupportStatus } from "@/lib/support";
import { supportOrderIdSchema } from "@/validations/support";
import { noIndexMetadata } from "@/lib/seo";
import { buttonClasses } from "@/components/ui/Button";
import ThanksAutoCheck from "@/components/support/ThanksAutoCheck";
import InstagramLink from "@/components/social/InstagramLink";
import InstagramGlyph from "@/components/social/InstagramGlyph";
import { INSTAGRAM } from "@/lib/social";

export const metadata = noIndexMetadata("Thank you");

// Cashfree sends people here after paying in a new window / UPI app.
export default async function SupportThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;
  const parsed = supportOrderIdSchema.safeParse(order_id);

  let status: SupportStatus = "not_found";
  let badge = false;
  if (parsed.success) {
    try {
      ({ status, badge } = await settleSupportOrder(parsed.data));
    } catch {
      status = "pending";
    }
  }

  const view = {
    paid: {
      icon: <CircleCheck size={44} className="text-primary-fg" aria-hidden="true" />,
      title: "Thank you! ☕",
      text: badge
        ? "Your support keeps DoonMeet free and growing. A ☕ Supporter badge now shows on your profile."
        : "Your support keeps DoonMeet free and growing. Thank you for supporting anonymously 💚",
    },
    pending: {
      icon: <Clock size={44} className="text-accent-fg" aria-hidden="true" />,
      title: "Confirming your payment…",
      text: "This can take a minute — this page checks again by itself. If money was deducted, it will be confirmed shortly — no need to pay again.",
    },
    failed: {
      icon: <XCircle size={44} className="text-danger" aria-hidden="true" />,
      title: "Payment not completed",
      text: "Nothing was charged. You can try again any time.",
    },
    not_found: {
      icon: <XCircle size={44} className="text-muted" aria-hidden="true" />,
      title: "We couldn't find this payment",
      text: "Check the link, or contact us if money was deducted.",
    },
  }[status];

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 pt-10 pb-16 text-center">
      {parsed.success && <ThanksAutoCheck orderId={parsed.data} pending={status === "pending"} />}
      {view.icon}
      <h1 className="mt-3 text-2xl font-extrabold">{view.title}</h1>
      <p className="mt-1 text-[15px] text-muted">{view.text}</p>
      <div className="mt-6 flex gap-2">
        {status === "pending" && (
          <Link href={`/support/thanks?order_id=${order_id ?? ""}`} className={buttonClasses("outline", "md")}>
            Check again
          </Link>
        )}
        <Link href={status === "paid" ? (badge ? "/profile" : "/") : "/support"} className={buttonClasses("primary", "md")}>
          {status === "paid" ? (badge ? "See your badge" : "Back to DoonMeet") : "Back to Support"}
        </Link>
      </div>
      {/* Supporters are our biggest fans: invite them to follow along. */}
      {status === "paid" && (
        <InstagramLink
          placement="support_thanks"
          className="mt-8 flex w-full items-center gap-3 rounded-[20px] border border-border bg-surface p-3.5 text-left transition-colors hover:border-primary-fg"
        >
          <span
            className="bg-instagram flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-white"
            aria-hidden="true"
          >
            <InstagramGlyph size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-text">See what your chai builds ☕</span>
            <span className="block text-sm text-muted">Follow {INSTAGRAM.label} on Instagram for updates</span>
          </span>
          <ArrowUpRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
        </InstagramLink>
      )}
    </div>
  );
}
