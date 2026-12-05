// One-off fix (Dec 2026): small fact and style corrections in place texts,
// so the DB matches the researched guides in src/data/placeGuides.ts.
//   - Maldevta: reached via Raipur (about 13 km from the Clock Tower), not
//     via Sahastradhara Road.
//   - Clock Tower: the clocks have stopped and been repaired several times
//     (not "don't run anymore"); the freedom fighters' names are on a gold
//     plaque on the tower (sources don't say "near its base").
//   - Malsi Deer Park: no source confirms a Monday closure.
//   - Em-dashes in these texts become commas or colons (site style).
// Each change is an exact text replacement: if the old text isn't there
// (already fixed or edited by hand), it's skipped. Safe to run more than once.
//
// Usage (from the project folder, with its .env):
//   npx tsx scripts/fix-place-facts-2026-12.ts --dry-run
//   npx tsx scripts/fix-place-facts-2026-12.ts
import "dotenv/config";
import mongoose from "mongoose";
import { Place } from "../src/models/Place";

type Field = "about" | "howToReach" | "bestTimeToVisit";

const FIXES: { slug: string; field: Field; from: string; to: string }[] = [
  {
    slug: "maldevta",
    field: "howToReach",
    from: "On the Raipur side of the city via Sahastradhara Road; taxis, autos and local buses go there",
    to: "About 13 km from the Clock Tower via Raipur; taxis, Vikrams and local buses go there",
  },
  {
    slug: "maldevta",
    field: "about",
    from: "drive past Sahastradhara Road and within an hour you're by the river",
    to: "head out via Raipur and in under an hour you're by the river",
  },
  {
    slug: "clock-tower",
    field: "about",
    from: "the Clock Tower — known to locals as Ghanta Ghar — is where",
    to: "the Clock Tower, known to locals as Ghanta Ghar, is where",
  },
  {
    slug: "clock-tower",
    field: "about",
    from: "and the names of local freedom fighters are engraved on a golden plate near its base.",
    to: "and a gold plaque on the tower carries the names of local freedom fighters.",
  },
  {
    slug: "clock-tower",
    field: "about",
    from: "The clocks on its six faces don't run anymore, but that hasn't slowed the place down one bit.",
    to: "Its six clocks have stopped and been repaired more than once over the years, but the place itself never slows down.",
  },
  {
    slug: "clock-tower",
    field: "bestTimeToVisit",
    from: "Any time of day — mornings for a quiet walk, evenings for the market buzz",
    to: "Any time of day: mornings for a quiet walk, evenings for the market buzz",
  },
  {
    slug: "rajpur-road",
    field: "about",
    from: "cafes, restaurants and shopping — everything from big international brands",
    to: "cafes, restaurants and shopping, with everything from big international brands",
  },
  {
    slug: "malsi-deer-park",
    field: "bestTimeToVisit",
    from: "October to March; it's closed on Mondays, and hours and fees can change, so check before going",
    to: "October to March; opening days, hours and fees can change, so check before going",
  },
];

async function run() {
  const dryRun = process.argv.includes("--dry-run");
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (run from the project folder with its .env)");
  await mongoose.connect(uri);

  const slugs = [...new Set(FIXES.map((f) => f.slug))];
  const places = await Place.find({ slug: { $in: slugs } }).select("slug about howToReach bestTimeToVisit");

  // Print the current values first, so there's a record of what was there.
  console.log("Before:");
  console.log(
    JSON.stringify(
      places.map((p) => ({ slug: p.slug, about: p.about, howToReach: p.howToReach, bestTimeToVisit: p.bestTimeToVisit })),
      null,
      2
    )
  );

  let changed = 0;
  for (const place of places) {
    let dirty = false;
    for (const fix of FIXES.filter((f) => f.slug === place.slug)) {
      const current = place[fix.field] ?? "";
      if (current.includes(fix.from)) {
        place[fix.field] = current.replace(fix.from, fix.to);
        dirty = true;
        changed++;
        console.log(`${dryRun ? "Would fix" : "Fixed"}: ${place.slug}.${fix.field}`);
      } else if (current.includes(fix.to)) {
        console.log(`Already fixed: ${place.slug}.${fix.field}`);
      } else {
        console.log(`Skipped (text differs, check by hand): ${place.slug}.${fix.field}`);
      }
    }
    if (dirty && !dryRun) await place.save();
  }
  for (const slug of slugs.filter((s) => !places.some((p) => p.slug === s))) {
    console.log(`Not found: ${slug}`);
  }
  console.log(`${dryRun ? "Dry run: " : ""}${changed} change(s).`);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error("Fix failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
