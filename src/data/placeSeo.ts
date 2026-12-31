// Search titles and descriptions for place pages (/places/[slug]).
//
// The places that get the most Google impressions have hand-written text
// here, built around what people actually search (Search Console queries,
// e.g. "rajpur road dehradun", "घंटाघर देहरादून" → "Ghanta Ghar"). Every
// other place gets a generated title and description from its own fields.
//
// Rules: only facts that are already on the place page (they were researched
// when the place was added), no em-dashes, title under ~50 characters (the
// layout adds " | DoonMeet" and Google cuts off around 60), description
// ~140–155 characters.

import { truncate } from "@/lib/seo";

interface PlaceSeoText {
  /** Page title without the brand. */
  title: string;
  description: string;
}

const PLACE_SEO: Record<string, PlaceSeoText> = {
  "rajpur-road": {
    title: "Rajpur Road Dehradun: Cafes, Shopping & Old Rajpur",
    description:
      "Rajpur Road is Dehradun's go-to street for cafes, Tibetan food, big brands and local boutiques, with Old Rajpur's quiet colonial lanes nearby.",
  },
  maldevta: {
    title: "Maldevta Dehradun: River, Waterfall & Picnic Spot",
    description:
      "Maldevta is a free riverside picnic spot 13 km from Dehradun's Clock Tower, with a short walk to a waterfall. How to reach, best time and safety tips.",
  },
  "clock-tower": {
    title: "Clock Tower (Ghanta Ghar) Dehradun: History & Facts",
    description:
      "Dehradun's six-sided Clock Tower, Ghanta Ghar, honours India's independence and local freedom fighters. History, Paltan Bazaar around it and how to reach.",
  },
  "asan-barrage": {
    title: "Asan Barrage Dehradun: Ramsar Site & Bird Watching",
    description:
      "Asan Barrage near Vikasnagar is Uttarakhand's first Ramsar site. See migratory ducks like the Ruddy Shelduck in winter. Best time, how to reach and tips.",
  },
  "robbers-cave": {
    title: "Robber's Cave (Guchhupani) Dehradun: Visitor Guide",
    description:
      "Robber's Cave, or Guchhupani, is a cool river cave 8 km from Dehradun where the stream disappears and returns. How to reach, best time and what to expect.",
  },
  "khalanga-war-memorial": {
    title: "Khalanga War Memorial Dehradun: Nalapani 1814",
    description:
      "The Khalanga memorial on Sahastradhara Road honours the Gorkha defenders of the 1814 Battle of Nalapani, led by Balbhadra Kunwar. Story, location and tips.",
  },
  "mussoorie-mall-road": {
    title: "Mussoorie Mall Road: Day Trip Guide from Dehradun",
    description:
      "Mall Road is the heart of Mussoorie, about an hour from Dehradun. Valley views, cafes, the Gun Hill ropeway and Camel's Back Road walk, plus travel tips.",
  },
  "malsi-deer-park": {
    title: "Malsi Deer Park (Dehradun Zoo): Timings & Animals",
    description:
      "Malsi Deer Park, now Dehradun Zoo, is closed on Mondays. Opening hours, animals to see, tips for families and how to reach it on the Mussoorie road.",
  },
  "tapkeshwar-temple": {
    title: "Tapkeshwar Temple Dehradun: Shiva Cave Temple Guide",
    description:
      "Tapkeshwar Mahadev is an old Shiva temple inside a natural cave in Dehradun, where water drips onto the Shivling. How to reach, best time and tips.",
  },
  "paltan-bazaar": {
    title: "Paltan Bazaar Dehradun: What to Buy, Eat & Location",
    description:
      "Paltan Bazaar is Dehradun's busiest market, right next to the Clock Tower. Clothes, spices, basmati rice and street food, plus how to reach and when to go.",
  },
  "prakasheshwar-mahadev-temple": {
    title: "Prakasheshwar Mahadev Temple, Mussoorie Road",
    description:
      "Prakasheshwar Mahadev is the red-and-white Shiva temple on the Dehradun to Mussoorie road that accepts no donations. How to reach, best time and tips.",
  },
  "kalsi-ashoka-edict": {
    title: "Kalsi Ashoka Rock Edict: History & How to Reach",
    description:
      "The Kalsi rock edict near Dehradun is a boulder carved with Emperor Ashoka's words over 2,200 years ago, near the Yamuna. How to reach, best time and tips.",
  },
  fri: {
    title: "Forest Research Institute (FRI) Dehradun: Guide",
    description:
      "FRI Dehradun, founded in 1878, has a grand 1929 Greco-Roman building, six museums and huge green lawns. History, how to reach and best time to visit.",
  },
};

// Day trips outside the city: "X near Dehradun" instead of "X, Dehradun".
const NEAR_DEHRADUN = new Set([
  "tiger-falls",
  "kempty-falls",
  "chakrata",
  "nag-tibba",
  "george-everest-house",
  "rajaji-national-park",
  "kalsi-ashoka-edict",
]);

const MAX_TITLE = 50;
const MAX_DESCRIPTION = 155;

// Em-dashes (and spaced en-dashes) become commas; ranges like "13–15 km"
// and names like "Dehradun–Mussoorie road" keep their dash.
const noDash = (text: string) => text.replace(/\s*—\s*/g, ", ").replace(/\s+–\s+/g, ", ").trim();

interface PlaceFields {
  title: string;
  shortDescription: string;
  howToReach?: string;
}

/** Hand-written text for top places, a generated version for the rest. */
export function getPlaceSeoText(slug: string, place: PlaceFields): PlaceSeoText {
  const custom = PLACE_SEO[slug];
  if (custom) return custom;

  const name = place.title.trim();
  const base = /dehradun/i.test(name)
    ? name
    : NEAR_DEHRADUN.has(slug)
      ? `${name} near Dehradun`
      : `${name}, Dehradun`;
  const title =
    [`${base}: How to Reach & Best Time`, `${base}: Travel Guide`].find((t) => t.length <= MAX_TITLE) ?? base;

  // Whole sentences only: add "How to reach" when it fits, else a short
  // pointer to what the page covers, else just the summary.
  const intro = noDash(place.shortDescription);
  const sentence = /[.!?]$/.test(intro) ? intro : `${intro}.`;
  const reach = place.howToReach ? noDash(place.howToReach).replace(/[.;,]+$/, "") : "";
  const description =
    [reach && `${sentence} How to reach: ${reach}.`, `${sentence} How to reach, best time and tips.`, sentence].find(
      (d) => d && d.length <= MAX_DESCRIPTION
    ) || truncate(sentence, MAX_DESCRIPTION);

  return { title, description };
}
