import type { BlogPost } from "../types";

// Facts checked 2026-12-05: road distance ~35 km (our Mussoorie page, route
// planners say 34–38 km); buses through the day with Library Chowk as the
// main stop (route planners, booking sites); FASTag at Mussoorie's tourist fee
// barriers and advance registration advisories (Garhwal Post, Outlook
// Traveller); Dehradun–Mussoorie ropeway from Purkul to Library Chowk under
// construction, ~15 min ride, target end of 2026 and not open yet (Swarajya,
// Daily Jagran, Aug 2026). Left out on purpose: bus and taxi fares, exact
// toll and entry fee amounts (they change and sources disagree).
const post: BlogPost = {
  slug: "dehradun-to-mussoorie",
  title: "Dehradun to Mussoorie: Distance, Bus, Taxi and the Kipling Trail",
  seoTitle: "Dehradun to Mussoorie: Distance, Bus, Taxi & Trail",
  description:
    "How to get from Dehradun to Mussoorie: distance and time, buses, shared taxis, driving tips, the Kipling Trail on foot, and the new ropeway that's being built.",
  keywords: [
    "Dehradun to Mussoorie",
    "Dehradun to Mussoorie distance",
    "Dehradun to Mussoorie bus",
    "Dehradun to Mussoorie taxi",
    "Kipling Trail",
    "Dehradun Mussoorie ropeway",
  ],
  category: "Day trips",
  publishedAt: "2026-12-05",
  updatedAt: "2026-12-05",
  image: {
    src: "/images/places/mussoorie-mall-road.webp",
    alt: "Mall Road in Mussoorie with shops and hotels along the hillside",
    width: 1200,
    height: 965,
    credit: {
      author: "ArmouredCyborg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Mall_Road,_Mussoorie.jpg",
    },
  },
  intro: [
    "Mussoorie is Dehradun's favourite escape, and it's close: about 35 km by road, roughly an hour on a normal day. How you go up changes the whole trip, though. Here's every way to get there, with the things locals wish someone had told them.",
  ],
  sections: [
    {
      heading: "Distance and travel time",
      blocks: [
        "The road distance is about 35 km. Without traffic the drive takes around an hour. On weekends, holidays and snow days it can take two hours or more, mostly because of jams near the top. If you're going on a weekend, leave early in the morning.",
      ],
    },
    {
      heading: "By bus",
      blocks: [
        "Government buses run from Dehradun to Mussoorie through the day, and Library Chowk at one end of Mall Road is the main stop at the top. It's the cheapest way up. Buses can be slow on busy days, so keep some buffer if you have a plan in Mussoorie.",
      ],
    },
    {
      heading: "By shared taxi or cab",
      blocks: [
        "Shared taxis leave once they fill up and are usually quicker than the bus. A private cab gives you the most freedom, especially if you also want to see [Kempty Falls](/places/kempty-falls) or [George Everest House](/places/george-everest-house). Fix the fare before you start, and ask whether parking and entry fees are included.",
      ],
    },
    {
      heading: "Driving yourself",
      blocks: [
        "The road climbs past [Malsi Deer Park](/places/malsi-deer-park) and [Prakasheshwar Mahadev Temple](/places/prakasheshwar-mahadev-temple) near Kuthal Gate, a popular stop for tea and darshan. After that come the hairpin bends, so drive slowly and use your horn on blind turns.",
        {
          list: [
            "**Fees and FASTag:** Mussoorie collects tourist fees at its barriers, and FASTag is being used there. Keep it recharged.",
            "**Peak season rules:** in busy seasons the administration has at times asked tourists to register in advance. Check the latest rules before a long weekend.",
            "**Parking:** park first and walk Mall Road instead of trying to drive through it.",
          ],
        },
      ],
    },
    {
      heading: "On foot: the Kipling Trail",
      blocks: [
        "The old bridle path from Rajpur still works, and it's the most memorable way up. It starts near the Shahanshahi Ashram in Rajpur, is about 9 km long and takes most people 2 to 3 hours uphill. Go early, carry water, and plan to take a cab or bus back down. More about the start point in our [Rajpur Road guide](/places/rajpur-road).",
      ],
    },
    {
      heading: "The Dehradun–Mussoorie ropeway (coming soon)",
      blocks: [
        "A ropeway of a little over 5 km is being built from Purkul village near Dehradun to Library Chowk in Mussoorie. Once it runs, the trip is expected to take about 15 minutes. Construction was set back by heavy rain damage, and the target is the end of 2026. As of December 2026 it hasn't opened yet; we'll update this guide when it does.",
      ],
    },
    {
      heading: "Once you're up there",
      blocks: [
        "Walk Mall Road and Camel's Back Road, ride the ropeway up to Gun Hill, and if you have time, head to Landour. Our [Mussoorie Mall Road guide](/places/mussoorie-mall-road) has the details. Going in winter? Read [where to see snow near Dehradun](/blog/snowfall-near-dehradun) first.",
        "Want company? Ask in the [public chat](/chat) who's heading up this weekend, or look for trips on [DoonMeet Events](/events).",
      ],
    },
  ],
  faqs: [
    {
      q: "How far is Mussoorie from Dehradun?",
      a: "About 35 km by road, roughly an hour's drive without traffic. Weekends and holidays can take two hours or more.",
    },
    {
      q: "What is the cheapest way to go from Dehradun to Mussoorie?",
      a: "The government bus. Buses run through the day and stop at Library Chowk in Mussoorie.",
    },
    {
      q: "Can you walk from Dehradun to Mussoorie?",
      a: "Yes, on the Kipling Trail from Rajpur. It's about 9 km uphill and takes most people 2 to 3 hours.",
    },
    {
      q: "Is the Dehradun–Mussoorie ropeway open?",
      a: "Not yet, as of December 2026. It's being built between Purkul and Library Chowk and is expected to make the trip in about 15 minutes once it opens.",
    },
  ],
};

export default post;
