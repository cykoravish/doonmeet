import type { BlogPost } from "../types";

// Built on what visitors wrote, retold in our own words, nobody named.
// Facts checked 2027-01-02:
// - Visitor reviews, addresses and daily hours: Google reviews shown on
//   Wanderlog, mostly May to November 2026 (AMA, Cafe De Piccolo, Kalsang,
//   First Gear, Chhaya). Y Cafe, Foresta, Tavaasa, Marigold and Just Cafe: the
//   same site's Dehradun cafe list, review dates not shown.
// - Areas, rough prices for two, AMA's link with Kalsang: Starfish Homestays
//   (2026), Dehradun Insider (Dec 2026), The Dehradun (Oct 2026), Stanza Living
//   (Aug 2026). Maulyar: Dehradun Wants, 20 May 2026 (only source for its
//   price and Wi-Fi).
// - Chhaya's weekly day off: Wanderlog says Monday, Yappe (checked Jan 2024)
//   and Starfish say Sunday. So the text says to check.
// Left out on purpose: star ratings (they change), exact prices, plug points
// (no source), Coco Osteria and Aristella (sources disagree on where they are,
// and one guide that praises Aristella looks like an advert), and cafes the
// list shows as permanently closed (Best Buddy's, Cafe Cibo, 70 Percent).
//
// RE-CHECK every few months: cafes close, move and change their hours.
const post: BlogPost = {
  slug: "best-cafes-in-dehradun",
  title: "Best Cafes in Dehradun: Pick One by Your Mood",
  seoTitle: "Best Cafes in Dehradun 2027: Views, Breakfast & Work",
  description:
    "Best cafes in Dehradun for breakfast, mountain views, quiet work, momos and small budgets, with timings, areas and what real visitors liked or didn't.",
  keywords: [
    "best cafes in Dehradun",
    "cafes in Dehradun",
    "cafes on Rajpur Road",
    "cafe with a view in Dehradun",
    "quiet cafes in Dehradun",
    "work-friendly cafes in Dehradun",
    "breakfast in Dehradun",
    "budget cafes in Dehradun",
  ],
  category: "City guide",
  publishedAt: "2027-01-02",
  updatedAt: "2027-01-02",
  // Photo: Commons, own work by the author, resized to 1200 px WebP.
  image: {
    src: "/images/blog/best-cafes-in-dehradun.webp",
    alt: "Shabalay, a fried Tibetan meat pie, on a plate at Orchard Restaurant in Dehradun",
    width: 1200,
    height: 900,
    credit: {
      author: "Satdeep Gill",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Mutton_Shabalay.jpg",
    },
  },
  intro: [
    "**Short answer: AMA Cafe or Cafe De Piccolo for breakfast, First Gear Cafe for the view, Chhaya Cafe for a quiet hour, and Kalsang for momos.** Every cafe looks perfect on Instagram. This list also tells you about the waiting, the steep road and the dishes to skip.",
    "We have not sat in every cafe here. We read what visitors wrote, mostly in 2026, and kept the good and the bad. Been to one of these lately? Tell everyone in the [DoonMeet public chat](/chat).",
  ],
  sections: [
    {
      heading: "Best cafes in Dehradun at a glance",
      blocks: [
        {
          list: [
            "**Breakfast:** AMA Cafe, Cafe De Piccolo",
            "**A date:** Cafe De Piccolo by day, First Gear Cafe at sunset",
            "**Sunset and city lights:** First Gear Cafe",
            "**Quiet time with a book or laptop:** Chhaya Cafe, Y Cafe, Maulyar BookCafe",
            "**Momos and Tibetan food:** Kalsang",
            "**Trees and greenery:** Foresta Cafe, Cafe Marigold",
            "**Near FRI:** Tavaasa Cafe",
            "**Small budget, near the Clock Tower:** Just Cafe",
          ],
        },
        "For most of these, guides put the bill at about ₹600 to ₹1,200 for two people. Just Cafe and Maulyar should cost less.",
      ],
    },
    {
      heading: "Cafe timings in Dehradun",
      blocks: [
        "These are the hours listed online in January 2027. They can change on holidays, so check once before you leave.",
        {
          list: [
            "**AMA Cafe, Kishanpur:** 8 AM to 10:30 PM",
            "**Cafe De Piccolo, near Sai Mandir:** 8 AM to 10:30 PM",
            "**Kalsang, lower Rajpur Road:** 8 AM to 11 PM",
            "**First Gear Cafe, Mussoorie Road:** 9 AM to 9:30 PM",
            "**Chhaya Cafe, Rajpur:** about 9:30 AM to 8:30 PM, closed one day a week",
          ],
        },
      ],
    },
    {
      heading: "For a long breakfast: AMA Cafe and Cafe De Piccolo",
      blocks: [
        "**AMA Cafe** is in Kishanpur on Rajpur Road, and it is linked to the Kalsang restaurants. It feels like a warm wooden cabin. People keep coming back for the pancakes, hot chocolate, avocado toast and cheesecake. It opens at 8 in the morning.",
        "The problem is that everyone knows about it. One visitor in October 2026 took a number, waited for a table, and then found the service slow in the rush. On weekends, try to reach before 10.",
        "**Cafe De Piccolo** is close by, near Sai Mandir, and also opens at 8. It looks like a small European cottage. One visitor in July 2026 found the morning calm and the service quick. The English breakfast, the pizza and the Nutella bomboloni (a filled doughnut) get the most love. Two things to know: prices are a little high, and the lights are quite dim.",
      ],
    },
    {
      heading: "For the view: First Gear Cafe",
      blocks: [
        "This one is on the Mussoorie road, above Malsi. The name is a hint. The last bit of road is so steep that you climb it in first gear, or just walk up.",
        "You come here for the valley, not for fancy food. Keep the order simple: Maggi, cheese sandwich, kothey momos, cold coffee. Visitors are happy with these, but not everyone liked the other dishes. Service can also go wrong when it is full.",
        "Go on a weekday, about an hour before sunset, and ask for a seat on the terrace. Carry a jacket in winter and mosquito cream in summer. It is also an easy stop on the way to Mussoorie. See our [Dehradun to Mussoorie guide](/blog/dehradun-to-mussoorie).",
      ],
    },
    {
      heading: "For quiet time: Chhaya, Y Cafe and Maulyar",
      blocks: [
        "**Chhaya Cafe** is at the Rajpur end of the road. Visitors talk about the calm terrace, the hills in front, and a cat that lives there. There is also a small shop with handmade things. Coffee and the walnut brownie are safe choices, while the food gets mixed reviews. Don't go just before closing time. One visitor was asked to finish in ten minutes.",
        "Chhaya is closed one day a week, but websites don't agree if it is Sunday or Monday. Call before you go on either day.",
        "**Y Cafe** is inside the old Hotel White House on Subhash Road. Think old furniture, books and a slow lunch. People love the place more than the prices.",
        "**Maulyar BookCafe** in Vasant Vihar is small and full of books. A local guide from May 2026 says it has free Wi-Fi and costs about ₹200 to ₹400. We could not find recent reviews, so call first.",
        "**Want to work from a cafe?** Choose a weekday afternoon. Ask about Wi-Fi and a plug point before you order, because we could not confirm plug points at any of these.",
      ],
    },
    {
      heading: "For momos and thukpa: Kalsang",
      blocks: [
        "Kalsang on lower Rajpur Road is an old Dehradun habit. Almost everyone here has an opinion on it. It opens at 8 in the morning and stays open till 11 at night.",
        "In 2026 the reviews are mixed. The jhol momos, the kothey momos and the colourful rooms get a lot of praise. But some old customers feel the food was better a few years ago, and a few found the ramen and chilli chicken disappointing. Our simple tip: go for the momos.",
        "The photo at the top is shabalay, a fried Tibetan meat pie. That plate is from Orchard Restaurant in Dehradun, not from a cafe on this list.",
      ],
    },
    {
      heading: "For greenery: Foresta and Cafe Marigold",
      blocks: [
        "**Foresta Cafe** is in Tibetan Lane, off Rajpur Road. It is full of plants and feels like a small forest. The lane to reach it is long and narrow, so a scooty is easier than a big car.",
        "**Cafe Marigold** is on Old Mussoorie Road, away from the crowd. Visitors describe plants, friendly staff and big portions, though some find it costly.",
      ],
    },
    {
      heading: "Not on Rajpur Road: Tavaasa and Just Cafe",
      blocks: [
        "**Tavaasa Cafe** is on Chakrata Road, opposite the [Forest Research Institute](/places/fri), so it fits well after a walk there. The pizzas and smoothie bowls are popular. Parking is hard, and one visitor got lukewarm coffee, so say clearly if you want it hot.",
        "**Just Cafe** is near the [Clock Tower](/places/clock-tower). It is simple, friendly and light on the pocket, which makes it good for students. You can walk to [Paltan Bazaar](/places/paltan-bazaar) after that.",
      ],
    },
    {
      heading: "One day, three cafes: an easy plan",
      blocks: [
        "These three go uphill in order, so you don't waste time going up and down. Pick a weekday.",
        {
          list: [
            "**Around 8:30 AM:** breakfast at AMA Cafe or Cafe De Piccolo, before the crowd.",
            "**Around noon:** go up to Rajpur for a slow coffee on the terrace at Chhaya Cafe. Check first that it is open that day.",
            "**One hour before sunset:** First Gear Cafe, for Maggi and the lights of the valley.",
          ],
        },
        "In between, you can walk in Old Rajpur or visit [Malsi Deer Park](/places/malsi-deer-park), which is closed on Mondays.",
      ],
    },
    {
      heading: "Small tips before you go",
      blocks: [
        {
          list: [
            "**Go on a weekday if you can.** On weekends, tables and parking on [Rajpur Road](/places/rajpur-road) both fill up.",
            "**Share a cab, or take a Vikram or e-rickshaw.** It is less trouble than finding parking.",
            "**Call before a long trip.** Some cafes on older lists have already shut down.",
            "**Don't reach just before closing time.** You may get rushed, and so will your food.",
            "**Heading up for snow?** Eat in Dehradun first, and then see [where to find snowfall near Dehradun](/blog/snowfall-near-dehradun).",
          ],
        },
      ],
    },
    {
      heading: "No one to go with?",
      blocks: [
        "A cafe is the easiest place to meet someone new. It is public, it is relaxed, and you can leave after one coffee. Ask in [Doon Foodies](/communities/doon-foodies) who is free this weekend, or make a small plan on [DoonMeet Events](/events). If you feel shy, read [how to make friends in Dehradun](/blog/how-to-make-friends-in-dehradun) first.",
      ],
    },
  ],
  faqs: [
    {
      q: "Which is the best cafe in Dehradun?",
      a: "It depends on what you want. AMA Cafe and Cafe De Piccolo are the popular choices for breakfast, First Gear Cafe for the view, and Chhaya Cafe for a quiet coffee.",
    },
    {
      q: "Which cafe in Dehradun has the best view?",
      a: "First Gear Cafe on the Mussoorie road is the one most people name for valley views and sunset. Go on a weekday, because weekends get crowded.",
    },
    {
      q: "Which cafes in Dehradun open early for breakfast?",
      a: "AMA Cafe, Cafe De Piccolo and Kalsang on Rajpur Road are all listed as opening at 8 AM.",
    },
    {
      q: "Which cafes in Dehradun are good for working on a laptop?",
      a: "Chhaya Cafe, Y Cafe and Maulyar BookCafe are the quieter ones. Go on a weekday and ask about Wi-Fi and plug points first.",
    },
    {
      q: "How much does a cafe visit in Dehradun cost?",
      a: "Around ₹600 to ₹1,200 for two people at most Rajpur Road cafes. Simpler places near the Clock Tower cost about ₹300 to ₹600 for two.",
    },
    {
      q: "Dehradun me sasta aur accha cafe kaun sa hai?",
      a: "Clock Tower ke paas Just Cafe ek simple aur budget option hai. Do logon ka kharcha lagbhag ₹300 se ₹600 tak aata hai.",
    },
  ],
};

export default post;
