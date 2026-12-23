// Lets any component (the DM header's call button) ask the site-wide call
// manager (DmCallManager, mounted once in the root layout) to start a call,
// without a context provider wrapping every page.
import type { DmCallParty } from "@/lib/voice/dmCallShared";

export const DM_CALL_START_EVENT = "doonmeet:dmcall-start";

export function requestDmCall(peer: DmCallParty): void {
  window.dispatchEvent(new CustomEvent<DmCallParty>(DM_CALL_START_EVENT, { detail: peer }));
}
