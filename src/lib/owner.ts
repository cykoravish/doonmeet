// The platform owner's account ("Doon Meet"). Shown as always online, with a
// "Founder" badge, so members can always find and message them — the owner
// gets an email for every DM and hops on from there.
// Keep this file free of any "next/…" import — server.ts/socket.ts use it.
//
// The id is already public (it's in the profile URL), so a default is fine;
// OWNER_USER_ID in the env overrides it.
export const OWNER_USER_ID = process.env.OWNER_USER_ID || "6a93cc694f5e18765a950ddb";

export function isOwnerId(id: unknown): boolean {
  return id != null && String(id) === OWNER_USER_ID;
}
