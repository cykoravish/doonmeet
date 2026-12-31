import type { BlogPost } from "../types";

// Facts checked 2026-12-31:
// - Monthly averages, rain and rainy days: India Meteorological Department
//   climate tables 1991-2020 (extremes 1901 onwards), read from the weather box
//   on Wikipedia's Dehradun page. Rounded here. Mussoorie: IMD 1971-2000, same way.
// - All-time high 43.9 on 4 June 1902 and 43.1 on 17 June 2024: IMD's own
//   extremes table (clims.imd.gov.in). 43.1 on 29 May 2024 and power cuts in
//   that heat: Garhwal Post, 30 May 2024.
// - 7.5 minimum on 16 December 2026, normal for the season, and fog warning:
//   ThePrint/PTI, 16 Dec 2026.
// - Fog from around 20 December to mid-January, gone by mid-February: notes of a
//   local homestay host (Starfish Homestays, Oct 2026). One source, so we say
//   "a local host".
// - Rain of 28 July 2026 and the September 2025 flood: see the Maldevta post.
// Left out on purpose: forecasts, today's temperature (we have no live data),
// monsoon arrival dates (no Dehradun source found), air quality.
//
// "2,160 mm" is the 1991-2020 yearly figure; older pages say about 2,070.
const post: BlogPost = {
  slug: "dehradun-weather-by-month",
  title: "Dehradun Weather by Month: Temperature, Rain and What to Pack",
  seoTitle: "Dehradun Weather by Month: Temperature, Rain & Fog",
  description:
    "Dehradun weather for all 12 months: average day and night temperature, rainy days, fog, the best time to visit and which clothes to pack.",
  keywords: [
    "Dehradun weather by month",
    "Dehradun temperature",
    "best time to visit Dehradun",
    "Dehradun winter temperature",
    "Dehradun weather in January",
    "Dehradun weather in December",
    "Dehradun monsoon",
    "Dehradun summer temperature",
  ],
  category: "City guide",
  publishedAt: "2026-12-31",
  updatedAt: "2026-12-31",
  image: {
    src: "/images/places/mindrolling-monastery.webp",
    alt: "The white Great Stupa of Mindrolling Monastery in Dehradun under a clear evening sky",
    width: 1200,
    height: 900,
    credit: {
      author: "DesiBoy101",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Mindrolling_Monastery_Stupa,_Dehradun_(60657).jpg",
    },
  },
  intro: [
    "**The best months in Dehradun are October, November, February and March.** Days are sunny, nights are cool and there is little rain. January is the coldest month, May is the hottest, and July and August are the wettest.",
    "The numbers below are 30-year averages from the India Meteorological Department, so a single day can be quite different. Want to know how it is outside right now? Ask in the [DoonMeet public chat](/chat). Someone will look out of the window for you.",
  ],
  sections: [
    {
      heading: "Dehradun temperature and rain, month by month",
      blocks: [
        "Average day temperature, average night temperature, and the number of rainy days:",
        {
          list: [
            "**January:** 20°C day, 7°C night, 3 rainy days",
            "**February:** 23°C day, 9°C night, 4 rainy days",
            "**March:** 27°C day, 13°C night, 3 rainy days",
            "**April:** 33°C day, 17°C night, 3 rainy days",
            "**May:** 35°C day, 21°C night, 4 rainy days",
            "**June:** 34°C day, 23°C night, 10 rainy days",
            "**July:** 31°C day, 24°C night, 21 rainy days",
            "**August:** 30°C day, 23°C night, 22 rainy days",
            "**September:** 30°C day, 21°C night, 12 rainy days",
            "**October:** 29°C day, 16°C night, 2 rainy days",
            "**November:** 26°C day, 11°C night, almost no rain",
            "**December:** 22°C day, 8°C night, 1 rainy day",
          ],
        },
      ],
    },
    {
      heading: "Winter: December to February",
      blocks: [
        "Winter here is two seasons in one day. In the afternoon you sit in the sun in a light sweater. After sunset the cold comes back fast, and you want a proper jacket. On 16 December 2026 the night temperature was 7.5°C, which the weather office called normal for this time.",
        "Mornings can be foggy. A local homestay host writes that the fog usually starts around 20 December, eases by the middle of January, and is gone by mid-February. If you have an early train, bus or flight, keep extra time.",
        "Does it snow? Almost never in the city. When it rains for a full cold day here, the hills above often get snow. See [where to find snowfall near Dehradun](/blog/snowfall-near-dehradun).",
        "**Pack:** a warm jacket, a sweater, a cap, warm socks, and one lighter layer for the afternoon.",
      ],
    },
    {
      heading: "Spring: March and April",
      blocks: [
        "March is easy weather. You can walk all day and still need only a light jacket at night. April gets warmer, and by the end of the month the afternoons feel like summer.",
        "This is a good time for long walks, cycling and day trips. Our list of [places to visit near Dehradun](/blog/places-to-visit-near-dehradun) has eight ideas.",
        "**Pack:** cotton clothes, a light jacket for the evening, and a cap.",
      ],
    },
    {
      heading: "Summer: May and June",
      blocks: [
        "Don't expect a cool hill station in summer. The average May day is 35°C, and a heatwave goes much higher. In 2024 the city touched 43.1°C, on 29 May and again on 17 June. The highest ever recorded is 43.9°C, back in June 1902.",
        "During that heat in 2024 there were power cuts too. So if you are booking a room for May or June, ask about AC and power backup.",
        "Go out early in the morning or after 5 pm. For the hot hours, people go to the water at [Robber's Cave](/blog/robbers-cave-dehradun) or [Sahastradhara](/blog/sahastradhara-dehradun), or up to [Mussoorie](/blog/dehradun-to-mussoorie), where the average May day is only about 23°C.",
        "**Pack:** loose cotton clothes, sunscreen, a cap and a water bottle. Add an umbrella from mid-June.",
      ],
    },
    {
      heading: "Monsoon: July to mid-September",
      blocks: [
        "Dehradun gets around 2,160 mm of rain in a year, and more than half of it falls in just July and August. It rains on about two days out of three. The valley turns very green, and it is beautiful from a dry balcony with chai and pakore.",
        "But please take the rain seriously. Rivers here can rise very fast. In September 2025 a flood damaged Sahastradhara and Robber's Cave, and washed away part of the road to [Maldevta](/blog/maldevta-dehradun). **On rainy days, stay away from rivers, and check the road before going up to the hills.** In an emergency, call 112.",
        "**Pack:** an umbrella or raincoat, shoes that grip and dry fast, extra socks, and a plastic cover for your phone.",
      ],
    },
    {
      heading: "After the rain: late September to November",
      blocks: [
        "October is hard to beat. The rain has mostly stopped, the hills are still green, and the air is clear. Days are warm and nights only need a light jacket.",
        "November is the driest month of the year. By the end of it, take out your warm clothes for the evening.",
        "**Pack:** normal clothes for the day, and a light jacket. A warmer one from mid-November.",
      ],
    },
    {
      heading: "Dehradun or Mussoorie: how much colder is it up there?",
      blocks: [
        "Mussoorie is only about 35 km away, but it is much higher, so it is around 10°C cooler in the day. In January the average there is 10°C in the day and 3°C at night. In May it is 23°C and 14°C.",
        "So if you are going up for even one evening, carry a warmer layer than you need in Dehradun.",
      ],
    },
    {
      heading: "So, when should you come?",
      blocks: [
        {
          list: [
            "**For sightseeing:** October, November, February or March",
            "**For snow in the hills:** second half of January, but no date is sure",
            "**For green views and fewer tourists:** late September",
            "**For treks and cycling:** October, November and March",
            "**Better to avoid:** July and August, if your plan is rivers, waterfalls or hill roads",
          ],
        },
        "Once your dates are fixed, see our [things to do in Dehradun](/blog/things-to-do-in-dehradun), and check [DoonMeet Events](/events) for what's on that week.",
      ],
    },
  ],
  faqs: [
    {
      q: "What is the best time to visit Dehradun?",
      a: "October, November, February and March. Days are between about 23°C and 29°C, nights are cool and there is very little rain.",
    },
    {
      q: "Which is the coldest month in Dehradun?",
      a: "January. The average is about 20°C in the day and 7°C at night, and some nights go lower. Mornings can be foggy.",
    },
    {
      q: "How hot does Dehradun get in summer?",
      a: "May is the hottest month, with an average of 35°C in the day. In 2024 it touched 43.1°C. The record is 43.9°C, from June 1902.",
    },
    {
      q: "Dehradun me sabse zyada thand kab padti hai?",
      a: "January me. Din me lagbhag 20°C aur raat me 7°C ke aas-paas rehta hai. Subah kohra bhi ho sakta hai, isliye garam jacket zaroor rakhein.",
    },
    {
      q: "When does it rain the most in Dehradun?",
      a: "July and August. On average it rains on 21 to 22 days in each of these months. Stay away from rivers on rainy days.",
    },
    {
      q: "Do I need warm clothes in Dehradun in October?",
      a: "A light jacket for the evening is enough. The average October night is about 16°C. Carry something warmer if you are also going to Mussoorie.",
    },
  ],
};

export default post;
