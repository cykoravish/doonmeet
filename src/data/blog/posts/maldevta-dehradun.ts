import type { BlogPost } from "../types";

// Built on what real visitors wrote, retold in our own words, nobody named.
// Facts checked 2026-12-25:
// - Visitor reviews 2021 to Nov 2026 (Google reviews shown on Wanderlog,
//   Yappe, Tripadvisor search previews, a 2022 post on Tripmatters).
// - Latest review, 20 Nov 2026: waterfall dry, road under construction.
// - Drowning risk: Amar Ujala 2 Aug 2026 (young man swept away while bathing
//   near Maldevta bridge). Rain: Intelliber India and ETV Bharat 28 Jul 2026
//   (233 mm in 24 hours; rocks and debris on the road past the bridge).
// - Sept 2025 flood: Garhwal Post 17 and 20 Sep 2025 (road washed away,
//   temporary road opened).
// - Free entry: Dehradun Tourism listing, Tripmatters. Distance: 13 km
//   (Tripmatters), 15 km (a visitor), 17 km (Dehradun Tourism).
// - Dawara Top 13 km from Raipur Chowk: Himalayan Dream Treks, Oct 2026.
// Left out on purpose: camping and hotel prices (old or not confirmed),
// opening hours (listings disagree), bus numbers and fares (not found).
//
// The place page (/places/maldevta) is the short guide. This post answers a
// different question, "what is it really like, and does the waterfall have
// water?", so the two don't compete (Search Console, Dec 2026: this post shows
// up for "maldevta waterfall", the place page for "maldevta dehradun").
// UPDATE the "Right now" section when the road work is over.
const post: BlogPost = {
  slug: "maldevta-dehradun",
  title: "Maldevta Waterfall and River, Dehradun: What It's Really Like",
  seoTitle: "Maldevta Waterfall, Dehradun: Does It Have Water Now?",
  description:
    "Maldevta waterfall can be dry for months. When it has water, how to walk there, what visitors say about the road and river, and how to stay safe.",
  keywords: [
    "Maldevta Dehradun",
    "Maldevta waterfall",
    "Maldevta picnic spot",
    "Maldevta best time to visit",
    "Maldevta road condition",
    "Maldevta entry fee",
    "Mal Devta Dehradun",
  ],
  category: "Day trips",
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-31",
  image: {
    src: "/images/places/maldevta.webp",
    alt: "The Song river winding between green hills at Maldevta near Dehradun, seen from above in the evening",
    width: 1200,
    height: 675,
    credit: {
      author: "Leo Ashford",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Song_River_Maldevta_Dehradun.jpg",
    },
  },
  intro: [
    "**Maldevta is a good half-day trip if you want a river, hills and some quiet close to Dehradun.** It is free, and you can reach it in about 40 minutes. But it does not look the same all year. Some people come back very happy. Some come back saying there was hardly any water.",
    "So we read what visitors have written over the last few years, good and bad. Here is what you should know before you go. Want to know how it looks today? Ask in the [DoonMeet public chat](/chat). Someone may have gone last weekend.",
  ],
  sections: [
    {
      heading: "Right now: winter 2026",
      blocks: [
        "The latest review we found is from 20 November 2026. That visitor said the waterfall was dry, work was going on along the road, and big vehicles could have trouble. A bike or small car is the safer choice for now.",
        "So go for the river, the sun and the hill views. Don't go only for the waterfall.",
      ],
    },
    {
      heading: "Where is the Maldevta waterfall?",
      blocks: [
        "It is a small waterfall, not a big one like [Kempty Falls](/places/kempty-falls). From the Maldevta bridge side, you walk a little over 1 km along the river. It takes about 15 to 20 minutes. There are many loose stones, so wear shoes with good grip and hold small kids by the hand.",
        "The waterfall is full only in the rainy season and for some time after it. That is also when the river is most dangerous. **The best time to try is October**, after the heavy rain stops. The hills are still green then, and there is a better chance of water.",
      ],
    },
    {
      heading: "What people like about Maldevta",
      blocks: [
        {
          list: [
            "**The view.** Even people who were not happy with the water said the hills looked beautiful.",
            "**It feels far from the city.** You leave the traffic at Raipur, and soon there is only the river and the hills.",
            "**It is free.** There is no ticket and no gate.",
            "**Morning cycling.** One rider went at 7:30 in the morning and met many other cyclists on the way.",
            "**Less crowd.** One visitor found it calmer on a weekend than [Robber's Cave](/places/robbers-cave) and [Sahastradhara](/places/sahastradhara).",
          ],
        },
      ],
    },
    {
      heading: "What people did not like",
      blocks: [
        {
          list: [
            "**Very little water in summer.** One person went in June 2026 and saw mostly stones.",
            "**Garbage.** This comes up again and again, for many years. Please take your plates, packets and bottles back with you.",
            "**It can look dry and empty.** One visitor in June 2023 said it looked nothing like the photos online. Most of those photos are from the rainy months.",
            "**Not much to eat.** Some people found small shops or a food van. Others found nothing good. Carry your own food and water.",
            "**Drinking by the road.** An older review warned families about this. Going in the morning helps.",
          ],
        },
      ],
    },
    {
      heading: "Best time to visit Maldevta",
      blocks: [
        {
          list: [
            "**October and November:** the best mix. Green hills, clean air and nice weather.",
            "**December to February:** good for a picnic in the sun. The water is low and cold. It gets cold fast once the sun goes behind the hills.",
            "**March to June:** go early in the morning or in the evening. Afternoons are hot and there is little shade near the river.",
            "**July to mid-September:** better to skip it. See the next part.",
          ],
        },
        "On any day, morning is best. There is less crowd and the sun is softer.",
      ],
    },
    {
      heading: "Is Maldevta safe?",
      blocks: [
        "On a dry day, yes, if you are careful. In the rainy season, please don't take a chance.",
        "The river here can rise very fast, even if it is not raining where you are standing. In September 2025, a flood washed away a big part of the road between Raipur and Maldevta. In July 2026, 233 mm of rain fell here in one day, and big rocks came down on the road. A few days later, on 2 August 2026, a young man was bathing near the Maldevta bridge when the strong water took him away.",
        {
          list: [
            "**Don't go into the river in the rainy season**, even if others are doing it.",
            "**Is the water turning brown or getting louder?** Move up and away from the river at once.",
            "**Don't put your tent or park your car on the riverbed.**",
            "**Start back before dark.** The road work makes night driving harder.",
            "**In an emergency, call 112.**",
          ],
        },
      ],
    },
    {
      heading: "How to reach Maldevta from Dehradun",
      blocks: [
        "Go to Raipur first, then keep going straight towards Maldevta. It is around 15 km from the [Clock Tower](/places/clock-tower). Some guides say 13 km and some say 17 km.",
        "A bike, scooty or car is the easiest. You can also take a Vikram or city bus towards Raipur and change there. If you are going without your own vehicle, fix your ride back before you start, because it is harder to find one in the evening.",
        "Like cycling? Many riders go past Maldevta towards Dawara Top, about 13 km from Raipur Chowk. It is a real climb, so carry enough water.",
      ],
    },
    {
      heading: "What to carry",
      blocks: [
        {
          list: [
            "Food, water and a mat to sit on",
            "Shoes with good grip, and slippers for the river side",
            "Extra clothes if you have kids with you",
            "A cap in summer, a jacket in winter",
            "One big bag to bring all your garbage back",
          ],
        },
      ],
    },
    {
      heading: "So, is it worth going?",
      blocks: [
        "Yes, if you want an easy morning by the river with friends, family or your cycle. No, if you want a big waterfall, cafes and lots of things to do. For that, see our list of [things to do in Dehradun](/blog/things-to-do-in-dehradun).",
        "Don't have anyone to go with? Ask in the [public chat](/chat), or make a small picnic or ride on [DoonMeet Events](/events). And if you have been to Maldevta, tell others how it was on our [Maldevta page](/places/maldevta). It really helps the next person.",
      ],
    },
  ],
  faqs: [
    {
      q: "Is there any entry fee for Maldevta?",
      a: "No. Maldevta is open to everyone and there is no ticket.",
    },
    {
      q: "Does Maldevta waterfall have water all year?",
      a: "No. It is full only in the rainy season and for some time after it. In summer and winter it can be almost dry. A visitor found it dry in November 2026.",
    },
    {
      q: "Can we bathe in the river at Maldevta?",
      a: "Not in the rainy season. The water can rise suddenly, and a young man was swept away near the bridge in August 2026. On dry days, stay only where the water is calm and shallow, and keep kids close.",
    },
    {
      q: "Is Maldevta good for families?",
      a: "Yes, for a morning picnic on a dry day. Carry your own food and water, and watch small kids near the river and on loose stones.",
    },
    {
      q: "How is the road to Maldevta now?",
      a: "In November 2026 a visitor said work was still going on and big vehicles could have trouble. Ask someone who went recently before you take a big car.",
    },
    {
      q: "How much time do you need at Maldevta?",
      a: "Two to three hours is enough for the river, a picnic and the short walk to the waterfall.",
    },
  ],
};

export default post;
