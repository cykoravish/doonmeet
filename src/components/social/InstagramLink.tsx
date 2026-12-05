import { INSTAGRAM } from "@/lib/social";

interface InstagramLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> {
  /**
   * Where the link sits (e.g. "home_card", "drawer"). Sent to Google
   * Analytics with each click, and any click on a link carrying it stops the
   * Instagram nudge for good. Both are handled by InstagramClickTracker,
   * which listens for clicks on `a[data-ig]` across the page.
   */
  placement: string;
  /** Open a DM with @doon.meet (Instagram app) instead of the profile. */
  dm?: boolean;
  children: React.ReactNode;
}

// Every link to DoonMeet's Instagram goes through here: new tab (the
// Instagram app on phones), safe rel, and the placement tag.
export default function InstagramLink({ placement, dm = false, children, ...props }: InstagramLinkProps) {
  return (
    <a
      {...props}
      href={dm ? INSTAGRAM.dmUrl : INSTAGRAM.url}
      target="_blank"
      rel="noopener noreferrer"
      data-ig={placement}
    >
      {children}
      <span className="sr-only"> (opens Instagram)</span>
    </a>
  );
}
