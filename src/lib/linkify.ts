// Finds web links inside a chat message, so they can be tapped. Pure string
// work with no HTML: the caller renders each part itself (MessageText.tsx).
//
// Only http and https links come out. "javascript:", "data:" and the rest
// stay plain text.

export type TextPart = { type: "text"; text: string } | { type: "link"; text: string; href: string };

// What can be part of a link: anything except spaces, quotes, angle brackets
// and invisible characters (zero-width and direction marks can disguise one).
const URL_CHAR = String.raw`[^\s<>"“”\`\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]`;
const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";

// People often type "meet.google.com/abc" without https. ".com" and friends
// count on their own. Short endings that are also words need a "/" after them,
// because "ok.in 5 minutes" is a missing space and not a website.
const CANDIDATE = new RegExp(
  [
    `https?://${URL_CHAR}+`,
    `www\\.${URL_CHAR}+`,
    `(?:${LABEL}\\.){1,4}(?:com|org|net|co\\.in|org\\.in|gov\\.in|ac\\.in)(?![a-z0-9@-]|\\.[a-z0-9])(?:[/?#]${URL_CHAR}*)?`,
    `(?:${LABEL}\\.){1,4}(?:in|me|gl|be|ly|io|app|link|page|co)/${URL_CHAR}*`,
    "doonmeet\\.in(?![a-z0-9@-]|\\.[a-z0-9])",
  ].join("|"),
  "gi",
);

const CLOSERS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

/** Drops the full stop, comma or bracket that belongs to the sentence, not the link. */
function trimEnd(url: string): string {
  let end = url.length;
  while (end > 0) {
    const ch = url[end - 1];
    if (/[.,!?;:'’*_~…।]/.test(ch)) {
      end--;
      continue;
    }
    const opener = CLOSERS[ch];
    if (opener) {
      const body = url.slice(0, end);
      // Keep a bracket that was opened inside the link: /wiki/Dehradun_(city)
      if (body.split(ch).length > body.split(opener).length) {
        end--;
        continue;
      }
    }
    break;
  }
  return url.slice(0, end);
}

function toHref(text: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    // "https://google.com@evil.site" looks like Google but opens evil.site.
    if (url.username || url.password) return null;
    if (!/[^.]\.[^.]/.test(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Splits a message into plain text and links, in order. Joined back, the text is unchanged. */
export function splitLinks(content: string): TextPart[] {
  const parts: TextPart[] = [];
  let from = 0;
  for (const match of content.matchAll(CANDIDATE)) {
    const start = match.index;
    // Part of a longer word or an email address (me@gmail.com): not a link.
    if (start > 0 && /[\p{L}\p{N}@._/-]/u.test(content[start - 1])) continue;
    const text = trimEnd(match[0]);
    const href = toHref(text);
    if (!href) continue;
    if (start > from) parts.push({ type: "text", text: content.slice(from, start) });
    parts.push({ type: "link", text, href });
    from = start + text.length;
  }
  if (from < content.length) parts.push({ type: "text", text: content.slice(from) });
  return parts;
}

/** The path when a link points to DoonMeet itself ("/events/…"), otherwise null. */
export function ownSitePath(href: string): string | null {
  const url = new URL(href);
  if (url.hostname !== "doonmeet.in" && url.hostname !== "www.doonmeet.in") return null;
  if (url.port || url.pathname.startsWith("/api/")) return null;
  // "//x" as a path would be read as another website.
  if (url.pathname.startsWith("//")) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}
