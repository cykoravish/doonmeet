// Blocks ads for sex work, escort services and "call boy" job scams in
// public content (posts, comments, events, the public chat).
//
// DoonMeet ranks for searches like "call girl dehradun", which pulls in
// spammers. These ads put members at risk (most are scams) and can get the
// whole site treated as adult content by search engines.
//
// Only clear advertising phrases are matched, so normal talk like "girls PG
// near Prem Nagar", "police escort" or "college girls hostel" still goes
// through. Plain TS with no Next.js imports: the Socket.IO server
// (src/lib/socket.ts) uses it too.

export const SOLICITATION_MESSAGE =
  "This looks like an ad for escort or adult services, which isn't allowed on DoonMeet.";

// Look-alike characters spammers use to dodge filters ("c4ll g1rl").
const LOOK_ALIKES: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s" };

/**
 * Lower-cases, folds look-alike characters, turns everything that isn't a
 * letter into single spaces and glues spaced-out words back together
 * ("c a l l g i r l" → "callgirl"). Padded with spaces so patterns can use
 * " word " as a word boundary that also works for Devanagari.
 */
export function normalizeForFilter(text: string): string {
  let s = text.normalize("NFKC").toLowerCase();
  s = s.replace(/[​-‏⁠﻿]/g, "");
  s = s.replace(/[013457@$]/g, (c) => LOOK_ALIKES[c] ?? c);
  s = s.replace(/[^\p{L}\p{M}]+/gu, " ").trim();
  s = s.replace(/(?<=^| )(?:\p{L} )+\p{L}(?= |$)/gu, (run) => run.replace(/ /g, ""));
  return ` ${s} `;
}

const PATTERNS: RegExp[] = [
  // call girl(s), callgirl
  / call ?girls? /,
  // escort service / escort girls / independent escort
  / escorts? (service|services|agency|girl|girls|available) /,
  / (independent|vip|russian|high profile|female|model|call) escorts? /,
  // "call boy job" / "playboy job" scams
  / (call ?boys?|play ?boys?) (job|jobs|service|services|vacancy|vacancies|work|kaam|naukri|requirement|hiring|registration|chahiye|bano|banne) /,
  / gigolos? /,
  // sex services and their usual euphemisms
  / sex (service|services|chat|video call) /,
  / (paid|cash) sex /,
  / body ?to ?body (massage|service|services) /,
  / (nuru|bb) massage /,
  / (college|vip|russian|independent|hot|high profile) girls? (service|services) /,
  / sugar (mummy|mommy|daddy) /,
  // Hindi
  / कॉल ?गर्ल /,
  / एस्कॉर्ट (सर्विस|सेवा|गर्ल) /,
];

/** True when the text reads like an escort / adult-service ad. */
export function isSolicitation(text: string): boolean {
  if (!text) return false;
  const normalized = normalizeForFilter(text);
  return PATTERNS.some((p) => p.test(normalized));
}
