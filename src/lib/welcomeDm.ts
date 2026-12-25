// Welcome DM: a short message from the owner's account ("Doon Meet",
// lib/owner.ts) to every new member, 30–45 seconds after they join (while
// they're most likely still on the site).
//
// A sweep (server.ts, every 15 seconds) picks verified accounts that are at least
// WELCOME_DELAY_MS old and haven't had one, claims each atomically (so two
// sweeps or a restart never send it twice) and sends it. Running from a sweep
// rather than a timer in the signup route means a restart can't lose one.
//
// Keep this file free of any "next/…" import — server.ts loads it.
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { OWNER_USER_ID } from "@/lib/owner";
import { ensureConversation, sendServerDm } from "@/lib/serverDm";

const WELCOME_DELAY_MS = 30 * 1000;
// Only accounts created from this point get one — older members don't
// suddenly receive a "welcome".
const WELCOME_SINCE = new Date("2026-12-23T00:00:00+05:30");
// Anyone who joined more than this long ago and still has no welcome (site
// was down, etc.) is skipped; a week-late "welcome" would be odd.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const BATCH = 20;

export function welcomeText(name: string): string {
  const first = name.trim().split(/\s+/)[0] || "there";
  return `Hi ${first}, I'm Ravish 👋\nI live in Dehradun, near Shimla Bypass Road. What about you?`;
}

let running = false;

export async function sendPendingWelcomeDms(): Promise<void> {
  if (running) return; // a slow sweep is still going
  running = true;
  try {
    await connectDB();
    const now = Date.now();
    const oldest = new Date(Math.max(WELCOME_SINCE.getTime(), now - MAX_AGE_MS));

    const owner = await User.findById(OWNER_USER_ID).select("name avatar isActive").lean();
    if (!owner || !owner.isActive) return;

    const due = await User.find({
      _id: { $ne: OWNER_USER_ID },
      isVerified: true,
      isActive: true,
      isDeleted: { $ne: true },
      welcomeDmSentAt: null,
      createdAt: { $gte: oldest, $lte: new Date(now - WELCOME_DELAY_MS) },
    })
      .select("_id")
      .limit(BATCH)
      .lean();

    for (const { _id } of due) {
      // Claim first: whoever flips welcomeDmSentAt sends; nobody else will.
      const user = await User.findOneAndUpdate(
        { _id, welcomeDmSentAt: null },
        { $set: { welcomeDmSentAt: new Date() } },
        { returnDocument: "after" }
      )
        .select("name")
        .lean();
      if (!user) continue;
      try {
        await sendWelcome(String(user._id), user.name, owner);
      } catch (error) {
        console.error("[welcome-dm] Failed for", String(user._id), error);
      }
    }
  } catch (error) {
    console.error("[welcome-dm] Sweep failed:", error);
  } finally {
    running = false;
  }
}

async function sendWelcome(
  userId: string,
  userName: string,
  owner: { name: string; avatar?: string | null }
): Promise<void> {
  const conversationId = await ensureConversation(OWNER_USER_ID, userId);
  if (!conversationId) return;
  await sendServerDm({
    conversationId,
    sender: { _id: OWNER_USER_ID, name: owner.name, avatar: owner.avatar ?? null },
    recipientId: userId,
    content: welcomeText(userName),
  });
  console.log(`[welcome-dm] Sent to ${userName} (${userId})`);
}
