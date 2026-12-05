import { Send } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { INSTAGRAM } from "@/lib/social";
import InstagramGlyph from "./InstagramGlyph";
import InstagramLink from "./InstagramLink";

// Home page card for DoonMeet's Instagram. Server-rendered, no client JS.
// `data-ig-card` tells InstagramNudge not to pop up while this card is
// already on screen.
export default function InstagramCard() {
  return (
    <section
      aria-labelledby="home-instagram"
      data-ig-card
      className="rounded-[24px] border border-border bg-surface p-5"
    >
      <div className="flex items-center gap-3.5">
        <span className="bg-instagram flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] text-white">
          <InstagramGlyph size={28} />
        </span>
        <div className="min-w-0">
          <h2 id="home-instagram" className="text-xl leading-tight font-extrabold text-text">
            DoonMeet is on Instagram 📸
          </h2>
          <p className="mt-0.5 text-[15px] font-semibold text-primary-fg">{INSTAGRAM.label}</p>
        </div>
      </div>
      <p className="mt-3 text-[15px] text-muted">
        Weekend plans, new events and hidden spots around Doon, right in your feed. Got an idea or a
        question? Just DM us.
      </p>
      <div className="mt-4 flex gap-2">
        <InstagramLink placement="home_card" className={buttonClasses("primary", "md", "flex-1 sm:flex-none")}>
          <InstagramGlyph size={18} />
          Follow us
        </InstagramLink>
        {/* ig.me chat links only work in the Instagram app, so phones only. */}
        <InstagramLink
          placement="home_card_dm"
          dm
          className={buttonClasses("outline", "md", "flex-1 sm:flex-none md:hidden")}
        >
          <Send size={17} aria-hidden="true" />
          Send a DM
        </InstagramLink>
      </div>
    </section>
  );
}
