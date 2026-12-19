// Feature an event at the top of Home and /events, or stop featuring it.
// By default it stays featured until the event is over (its end time, or
// the end of its day in IST); the card then disappears by itself.
//
// Usage (from the project folder, with its .env):
//   npx tsx scripts/feature-event.ts <slug> --dry-run
//   npx tsx scripts/feature-event.ts <slug>
//   npx tsx scripts/feature-event.ts <slug> --until 2026-12-20T18:00:00+05:30
//   npx tsx scripts/feature-event.ts <slug> --off
import "dotenv/config";
import mongoose from "mongoose";
import { Event } from "../src/models/Event";
import { eventEndTime } from "../src/lib/events";

async function main() {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith("--"));
  const dryRun = args.includes("--dry-run");
  const off = args.includes("--off");
  const untilArg = args.includes("--until") ? args[args.indexOf("--until") + 1] : null;

  if (!slug) throw new Error("Give the event's slug, e.g. npx tsx scripts/feature-event.ts my-event-123");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");

  await mongoose.connect(process.env.MONGODB_URI);
  const event = await Event.findOne({ slug }).select("title date endsAt status featuredUntil");
  if (!event) throw new Error(`No event with slug "${slug}"`);
  if (event.status !== "published") throw new Error(`"${event.title}" is ${event.status}, not published`);

  let until: Date | null = null;
  if (!off) {
    until = untilArg ? new Date(untilArg) : eventEndTime(event.date, event.endsAt);
    if (Number.isNaN(until.getTime())) throw new Error(`Bad --until date: ${untilArg}`);
    if (until.getTime() <= Date.now()) throw new Error(`${until.toISOString()} is already in the past`);
  }

  console.log(`Event:  ${event.title} (${event.date.toISOString()})`);
  console.log(`Before: featuredUntil = ${event.featuredUntil?.toISOString() ?? "null"}`);
  console.log(`After:  featuredUntil = ${until?.toISOString() ?? "null"}`);

  if (dryRun) {
    console.log("Dry run: nothing changed.");
  } else {
    await Event.updateOne({ _id: event._id }, { $set: { featuredUntil: until } });
    console.log("Saved.");
  }
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
