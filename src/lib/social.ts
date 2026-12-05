// DoonMeet's official social accounts. Change a handle here and every link,
// card and the Organization JSON-LD follow.
const INSTAGRAM_HANDLE = "doon.meet";

export const INSTAGRAM = {
  handle: INSTAGRAM_HANDLE,
  label: `@${INSTAGRAM_HANDLE}`,
  url: `https://www.instagram.com/${INSTAGRAM_HANDLE}/`,
  // Meta's official "message us" link: opens a chat with the account in the
  // Instagram app. Meta says it isn't supported on Instagram Web, so DM
  // buttons are shown on mobile only.
  dmUrl: `https://ig.me/m/${INSTAGRAM_HANDLE}`,
} as const;
