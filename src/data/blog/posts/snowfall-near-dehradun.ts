import type { BlogPost } from "../types";

// Facts checked 2026-12-05 (Wikipedia: Mussoorie, Dhanaulti; Uttarakhand
// Tourism: Chakrata; trek operators for Nag Tibba heights) and 2026-12-25:
// - Snow dates: All India Radio 23 Jan 2026 (first snow of last winter in
//   Mussoorie, Dhanaulti, Surkanda Devi, Lokhandi), Amar Ujala 29 Jan 2026
//   (second spell, melted in the rain), Amar Ujala via meridevbhoomi.com
//   (9 and 23-24 Dec 2024). No confirmed snow this winter as of 25 Dec 2026.
// - Dehradun city: Ruskin Bond, Outlook "Mussoorie Diary" (January 1945);
//   state met director on Rajpur, The Pioneer 2019; hail taken for snow,
//   Hill Post and Deccan Herald (year not confirmed, so not stated).
// - Chakrata roads: Daily Jagran 30 Jan 2026; Tribune/IANS 29 Jan 2019.
// - Landour vehicle cap: Garhwal Post, 2026.
// - Travellers' experiences: public trip reports and Q&A threads on Tripoto
//   (mostly 2020), retold in our own words, nobody named.
// - Status re-checked 2026-12-31: no confirmed snow in Mussoorie or Dhanaulti
//   (Himalaya Shelter, 29 Dec; Starfish Homestays, 22 Dec), none found for
//   Chakrata. High peaks white as seen from Mussoorie: Amar Ujala 14 Dec 2026.
// - Status re-checked 2027-01-02: still none reported in Mussoorie, Landour,
//   Dhanaulti or Surkanda Devi (Suzu Travels, 2 Jan); none found for Chakrata.
// - Search Console, Dec 2026: people who click want the nearest place and
//   whether it has snowed yet, so the title and the first sections say that.
// Left out on purpose: weather forecasts (they go stale and disagreed), the
// Landour registration website (sources disagree on the address), Dhanaulti's
// distance from Dehradun (61-74 km) and Nag Tibba permit details.
//
// UPDATE the "Has it snowed near Dehradun yet?" section when the first snow falls.
const post: BlogPost = {
  slug: "snowfall-near-dehradun",
  title: "Does It Snow in Dehradun? Where to Find Snowfall Nearby",
  seoTitle: "Snowfall Near Dehradun 2026-27: Nearest Places & Status",
  description:
    "Has it snowed near Dehradun yet? This winter's status, the nearest places to see snow (Mussoorie, Dhanaulti, Chakrata), the best month and road tips.",
  keywords: [
    "does it snow in Dehradun",
    "snowfall in Dehradun",
    "snowfall near Dehradun",
    "where to see snow near Dehradun",
    "nearest snowfall place from Dehradun",
    "Dehradun me snowfall",
    "snowfall in Mussoorie",
    "Dhanaulti snowfall",
    "Chakrata snowfall",
    "Nag Tibba snow trek",
  ],
  category: "Day trips",
  publishedAt: "2026-12-05",
  updatedAt: "2027-01-02",
  image: {
    src: "/images/blog/snowfall-near-dehradun.webp",
    alt: "Snow-covered Mussoorie and Landour on a clear winter morning, with the plains far below",
    width: 1200,
    height: 831,
    credit: {
      author: "Paul Hamilton",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Morning_Snow_on_Landour_Bazar_(14644633299).jpg",
    },
  },
  intro: [
    "**No, it almost never snows in Dehradun city.** For snow, go up. Mussoorie is about an hour away, Dhanaulti is a better bet, and Chakrata gets the heaviest snow of the three. January is the most likely month.",
    "Don't want to go alone? Ask in the [DoonMeet public chat](/chat) who's heading up, or if anyone up there can see snow right now.",
  ],
  sections: [
    {
      heading: "Has it snowed near Dehradun yet? Winter 2026-27",
      blocks: [
        "**Not yet, as far as we can tell.** As of 2 January 2027, we haven't found a confirmed report of snow in Mussoorie, Dhanaulti or Chakrata this season. That's not strange. Last winter, all three had to wait until 23 January 2026 for their first snow. The winter before that, Mussoorie got it early, on 9 December.",
        "Seen photos of white mountains from Mussoorie this winter? On a clear day, that's the high Himalayan peaks far behind the town, not snow in the town itself.",
        "So if you're going up in the next few days, go for the hills and the bonfire, and treat snow as a bonus. If snow is the whole point of your trip, keep your dates loose and aim for the second half of January. For the city itself, see [Dehradun weather by month](/blog/dehradun-weather-by-month).",
      ],
    },
    {
      heading: "Nearest places to see snowfall from Dehradun",
      blocks: [
        {
          list: [
            "**Closest:** Mussoorie and Landour, about 35 km and an hour away. Easy to reach, but the snow can be gone in hours.",
            "**Best balance:** Dhanaulti and Surkanda Devi, around 25 km beyond Mussoorie. Higher up, so the chances are better.",
            "**Most snow:** Chakrata and Lokhandi, about 88 km from Dehradun. Also the easiest place to get stuck.",
            "**On foot:** Nag Tibba, a little over 3,000 m, if you can handle a real trek.",
          ],
        },
      ],
    },
    {
      heading: "Mussoorie and Landour",
      blocks: [
        "Mussoorie snow doesn't wait for you. On 28 January 2026, the town turned white early in the morning, and then rain washed most of it away. If you wake up in Dehradun, see the videos and leave after lunch, you may only find wet roads.",
        "Go higher for a better chance. Lal Tibba in Landour, at around 2,275 m, usually gets snow before Mall Road does. One thing to know before you drive: Landour now has a daily limit of 500 tourist vehicles and asks for online registration, as Garhwal Post reported in 2026. Check the current rule first, or leave the car in Mussoorie and walk up.",
        "More in our [Mussoorie Mall Road guide](/places/mussoorie-mall-road) and [Dehradun to Mussoorie guide](/blog/dehradun-to-mussoorie).",
      ],
    },
    {
      heading: "Dhanaulti and Surkanda Devi",
      blocks: [
        "When people ask online whether they'll see snow in Mussoorie on certain dates, the most common reply is: try Dhanaulti instead. It's around 25 km further on, higher and quieter, with deodar forests all around. Nearby, Surkanda Devi temple sits even higher, at about 2,750 m. You can walk up from Kaddukhal, or take the ropeway if it's running.",
        "Getting there on a snow day is the hard part. One solo traveller wrote about taking a bus from Mussoorie one February. Snow stopped it about 7 km short of Dhanaulti, and the conductor said it wouldn't move before afternoon. They walked the rest, warmed up with Maggi and chai, and had to borrow gloves from a stranger. A sweater and one jacket were not enough, they said.",
        "If Mussoorie is jammed, there's another way up: Rishikesh, Chamba, then Kaddukhal. It's longer, but it skips Mussoorie town completely.",
      ],
    },
    {
      heading: "Chakrata and Lokhandi",
      blocks: [
        "Chakrata, about 88 km from Dehradun, is where you go for proper snow. It's also where people get into trouble.",
        "In January 2020, two travellers drove up from Dehradun as rain was turning to snow. Near Chakrata, a local told them the car wouldn't make it past the next bend, and to park and walk the last 2 km. They kept driving. The car slid on the ice and turned sideways across the road, with a deep drop next to it. It took eight local men, a Bolero and a rope to turn it around. **So if a local tells you to stop, stop.**",
        "The road beyond, towards Lokhandi, is the first to close. It was shut for days after the January 2026 snow. In January 2019, four visitors were stuck at a Lokhandi hotel for more than a week. Carry some cash, food and any medicines you need, and fill the tank before you start climbing.",
        "Chakrata is a cantonment, so foreign nationals need special permission to visit. More in our [Chakrata guide](/places/chakrata).",
      ],
    },
    {
      heading: "Nag Tibba, for trekkers",
      blocks: [
        "Want to walk in the snow, not just click photos of it? Nag Tibba is the classic winter trek from Dehradun. It starts from Pantwari village, and the top is just over 3,000 m. From late December to February, the campsite and the oak forest near the top are often under snow.",
        "Go with a group that knows the route, ask about permits at Pantwari, and carry real winter gear. Details in our [Nag Tibba guide](/places/nag-tibba).",
      ],
    },
    {
      heading: "What people wish they'd known",
      blocks: [
        "We read through trip reports from people who went looking for snow in these hills. The same few things keep coming up:",
        {
          list: [
            "**Go after the snowfall, not during it.** The day after is prettier and much safer.",
            "**Beat the jam.** The first sunny day after snow brings everyone up. Go on a weekday if you can.",
            "**Watch the shaded bends.** Ice stays there long after the rest of the road is clear, mostly early in the morning and after sunset.",
            "**Not used to snow? Take a local taxi.** It costs less than a dented car.",
            "**Carry a power bank.** Phone batteries drain fast in the cold, and the network can drop near Chakrata.",
            "**Pack gloves, dry socks and shoes with grip.** Two travellers in Chakrata found their socks frozen by morning.",
            "**Ask the hotel two things:** is there a heater, and what happens when the power goes? Cuts are common after heavy snow.",
            "**In an emergency, call 112.**",
          ],
        },
      ],
    },
    {
      heading: "Has it ever snowed in Dehradun city?",
      blocks: [
        "Yes, but you'd have to ask someone's dada-dadi. Ruskin Bond has written about snow falling on Dehra in January 1945, and it had melted by the next morning. The state weather office has also said that Rajpur, on the edge of the city, used to get decent snow in the past.",
        "Since then, an early-morning hailstorm once had people so sure it was snow that the weather office had to step in and say it wasn't. But here's a useful sign: when Doon has a day of cold, steady winter rain, the hills above are often getting snow. That's exactly what happened on 23 January 2026.",
      ],
    },
    {
      heading: "Find company for the trip",
      blocks: [
        "Meet over breakfast in the city before you drive up. Some of the [best cafes in Dehradun](/blog/best-cafes-in-dehradun) open at 8 AM.",
        "A snow trip is more fun, and safer, with a few people in the car. Ask in the [public chat](/chat) who's going this weekend, or look for trips on [DoonMeet Events](/events). Nobody's planned one yet? Post your own and let Doon join in.",
      ],
    },
  ],
  faqs: [
    {
      q: "Does it snow in Dehradun?",
      a: "Almost never in the city itself. The nearby hills, like Mussoorie, Dhanaulti and Chakrata, get snow most winters.",
    },
    {
      q: "Kya Dehradun me snowfall hota hai?",
      a: "Dehradun city me lagbhag kabhi nahi. Barf dekhni hai to Mussoorie, Dhanaulti ya Chakrata jaiye. Sabse zyada chance January me hota hai.",
    },
    {
      q: "What is the nearest place to see snow from Dehradun?",
      a: "Mussoorie, about an hour away. Lal Tibba in Landour, above the town, usually gets snow first. Dhanaulti is further but has a better chance.",
    },
    {
      q: "Which month is best for snowfall near Dehradun?",
      a: "January, especially the second half. Snow can fall any time from December to February, but no date is guaranteed.",
    },
    {
      q: "Will I see snow in Mussoorie at Christmas or New Year?",
      a: "Maybe, but don't count on it. In 2024 it snowed there in December. Last winter the first snow came only on 23 January 2026.",
    },
    {
      q: "Is it safe to drive to Mussoorie after snowfall?",
      a: "Usually yes, if you wait for the snow to stop, drive slowly and follow the police. Shaded bends can stay icy. If you're not used to snow, take a local taxi.",
    },
  ],
};

export default post;
