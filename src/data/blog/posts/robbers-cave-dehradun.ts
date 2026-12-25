import type { BlogPost } from "../types";

// Built on what real visitors wrote, retold in our own words, nobody named.
// Facts checked 2026-12-25:
// - Visitors: a Tripoto trip report (March 2020), a Live the World post (Nov
//   2022), and undated reviews shown on Airial.
// - Flood: Vision 2020 News, 25 Sep 2025 (closed from 16 Sep 2025, a local
//   councillor put the damage at about 70%). We found no official reopening
//   date. People were inside again by Aug 2026 (Agrasar Bharat, 22 Aug 2026,
//   on a viral video of loud music in the cave).
// - Prices: Duniakagyan, updated 1 May 2026, same as Outlook Traveller, March
//   2024 (entry 35, slippers 10, locker 30, changing room 20, parking 20/30).
//   Some pages still say entry 25.
// - Length about 600 m, the robbers story as local belief: Wikipedia.
// Left out on purpose: the "10 m waterfall" (sources mean different things),
// bus numbers, and chest-deep water as a normal thing (one second-hand line).
//
// No photo yet: the one on /places/robbers-cave has no source or license on
// record. Wikimedia candidate: "Guchu Pani Robbers Cave ate Dehradun.jpg",
// Annie.vfx, CC BY 4.0.
//
// The place page (/places/robbers-cave) is the short guide. This post answers
// "what is it like, what does it cost, what should I wear?".
const post: BlogPost = {
  slug: "robbers-cave-dehradun",
  title: "Robber's Cave, Dehradun: Know This Before You Get Wet",
  seoTitle: "Robber's Cave Dehradun: Entry Fee, Water & Tips",
  description:
    "Robber's Cave (Guchhupani) in simple words: entry fee, how deep the water is, what to wear, best time, and what visitors wish they had known.",
  keywords: [
    "Robber's Cave Dehradun",
    "Robbers Cave Dehradun",
    "Guchhupani Dehradun",
    "Gucchu Pani",
    "Robber's Cave entry fee",
    "Robber's Cave timings",
    "what to wear in Robber's Cave",
  ],
  category: "Day trips",
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  // Cropped from the portrait original; CC BY asks us to say so.
  image: {
    src: "/images/blog/robbers-cave-dehradun.webp",
    alt: "High rock walls inside Robber's Cave, Dehradun, with sunlight coming through a narrow gap",
    width: 1080,
    height: 608,
    credit: {
      author: "Annie.vfx",
      license: "CC BY 4.0, cropped",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Guchu_Pani_Robbers_Cave_ate_Dehradun.jpg",
    },
  },
  intro: [
    "**At Robber's Cave, you will get wet. That is the whole fun.** You walk inside a narrow cave with high rock walls, and a cold stream runs under your feet. The water is mostly up to your ankles or knees. Entry is about ₹35, and two hours is enough.",
    "Locals call it Guchhupani. We read what visitors wrote about it, and put the useful things in one place. Need friends to go with? Ask in the [DoonMeet public chat](/chat).",
  ],
  sections: [
    {
      heading: "Is Robber's Cave open now?",
      blocks: [
        "It was closed from 16 September 2025, after the big flood in Dehradun. The damage was heavy, and shopkeepers there lost their season.",
        "We could not find an official date for when it opened again. But by August 2026 people were walking inside the cave again. If it has rained a lot in the last few days, ask someone before you go. The staff can also stop people from going into the water, even when the gate is open.",
      ],
    },
    {
      heading: "How much money do you need?",
      blocks: [
        {
          list: [
            "**Entry:** about ₹35 per person. Some websites still say ₹25.",
            "**Slippers on rent:** about ₹10.",
            "**Locker:** about ₹30.",
            "**Changing room:** about ₹20.",
            "**Parking:** about ₹20 for a bike and ₹30 for a car. It can be more on busy days.",
          ],
        },
        "These prices are from a guide updated in May 2026, so they may change a little. Visitors say the ticket counter takes only cash, so keep some change with you. The usual time is 7 in the morning to 6 in the evening.",
      ],
    },
    {
      heading: "What is it like inside?",
      blocks: [
        "After parking, you walk for a few minutes to reach the entrance. Then you step into the water and start walking against the stream. The path is narrow in some places, and sunlight comes in from the gaps above. Many people take their best photos here.",
        "At the end there is a small waterfall. One visitor just sat there for some time with their feet in the water. Another one, who went in 2020, was really impressed by it. The full cave is about 600 metres long, but most people turn back from the waterfall.",
        "There is no food inside. Outside, you get Maggi, chai and pakoras, and they taste much better when your feet are cold.",
      ],
    },
    {
      heading: "What to wear and carry",
      blocks: [
        {
          list: [
            "**Slippers or sandals with grip.** Don't go barefoot. One visitor said the stones are rough and they hurt. No sports shoes also, they will stay wet all day.",
            "**Shorts, or pants you can fold up to the knee.** Jeans get heavy in water.",
            "**One extra pair of clothes and a small towel.**",
            "**A plastic pouch for your phone.** The floor is slippery, and everyone wants photos.",
            "**A small bag.** Put the big one in the locker.",
          ],
        },
      ],
    },
    {
      heading: "Best time to go",
      blocks: [
        {
          list: [
            "**April to June:** the best months. It is hot outside and cold inside. It is also the most crowded.",
            "**October and November:** nice weather and fewer people.",
            "**December to February:** the water is very cold. Go in the afternoon, when it is a little warmer, and keep dry socks ready.",
            "**July to mid-September:** please skip it.",
          ],
        },
        "On weekends it gets very crowded, and parking is hard to find. Try to reach in the morning, before 9 if you can.",
      ],
    },
    {
      heading: "Why you should not go in the rain",
      blocks: [
        "Some websites say the rainy season is the best time, because there is more water. Please don't listen to that. The cave is narrow. If water comes down fast from the hills, there is no side to run to.",
        "**If the water turns brown, gets louder or starts rising, come out at once.** Don't stop for photos. Listen to the staff if they ask you to come out. In an emergency, call 112.",
      ],
    },
    {
      heading: "Can you take kids and parents?",
      blocks: [
        "Kids usually love it. Hold their hand the whole time, because the stones move and the floor is slippery. It is not a place for a baby pram.",
        "For parents or grandparents with knee pain, it can be hard. They can sit near the food stalls while you go in. If you want a place where everyone can sit near the water, [Sahastradhara](/blog/sahastradhara-dehradun) may be easier.",
      ],
    },
    {
      heading: "Were there really robbers here?",
      blocks: [
        "That is the story. Local people say that robbers used this cave in the British time to hide themselves and the things they had looted. There is no strong proof, but when you are inside, it is easy to believe.",
      ],
    },
    {
      heading: "How to reach Robber's Cave",
      blocks: [
        "It is about 8 km from the city, near Anarwala village. By bike, scooty, auto or cab it is a short ride. Local buses and Vikrams also go towards Anarwala, and from there you walk around 1 km.",
        "You can also see [Tapkeshwar Temple](/places/tapkeshwar-temple) on the same day, as it is on the same side of the city.",
      ],
    },
    {
      heading: "Small things that help everyone",
      blocks: [
        "In August 2026, a video of some boys dancing inside the cave with a big speaker went viral, and many people were angry. Sound becomes very loud between those walls. So keep the music off, take your garbage back, and let others pass when the path is narrow.",
        "Been there lately? Write a small review on our [Robber's Cave page](/places/robbers-cave). And if you want a group for the weekend, make a plan on [DoonMeet Events](/events).",
      ],
    },
  ],
  faqs: [
    {
      q: "What is the entry fee of Robber's Cave Dehradun?",
      a: "About ₹35 per person in 2026. Some websites still say ₹25. Carry cash, because visitors say the counter does not take cards.",
    },
    {
      q: "How deep is the water in Robber's Cave?",
      a: "Mostly up to the ankles or knees on normal days. It can rise very fast after heavy rain, so don't go in then.",
    },
    {
      q: "What are the timings of Robber's Cave?",
      a: "Usually 7 AM to 6 PM, every day. It can be closed when there is too much rain.",
    },
    {
      q: "Can I go to Robber's Cave without getting wet?",
      a: "No. The path itself is in the water. Wear slippers with grip and carry extra clothes.",
    },
    {
      q: "Can we visit Robber's Cave and Sahastradhara in one day?",
      a: "Yes. Do Robber's Cave in the morning, have lunch, and then go to Sahastradhara. Keep around two hours for each place.",
    },
    {
      q: "Is Guchhupani the same as Robber's Cave?",
      a: "Yes. Guchhupani, also written as Gucchu Pani, is the local name for Robber's Cave.",
    },
  ],
};

export default post;
