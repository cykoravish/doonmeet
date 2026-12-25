import type { BlogPost } from "../types";

// Trips OUTSIDE the city, nearest first. The things-to-do post covers places
// in the city, so keep the two apart. Built on real trip reports (Tripoto
// posts by people who went to Landour, Rishikesh, Paonta Sahib, Dhanaulti,
// Kanatal, Chakrata and Lansdowne), retold in our own words, nobody named.
// Checked on 2026-12-25. Will go out of date, so check again:
//  - Rishikesh: Ram Jhula closed since 25 July 2026, no reopening date found;
//    local guides say the Beatles Ashram is shut for renovation.
//  - Haridwar Kumbh: 14 January to 20 April 2027 in most listings; we did not
//    find the state's official calendar.
//  - Surkanda Devi ropeway price: sources disagree (about ₹110 one way).
const post: BlogPost = {
  slug: "places-to-visit-near-dehradun",
  title: "Places to Visit Near Dehradun: 8 Trips, Nearest First",
  seoTitle: "Places to Visit Near Dehradun: 8 Weekend Trips",
  description:
    "Where to go near Dehradun for a day or a weekend: Mussoorie, Rishikesh, Dhanaulti, Chakrata and more, with distance, time and tips from travellers.",
  keywords: [
    "places to visit near Dehradun",
    "weekend trips from Dehradun",
    "one day trip from Dehradun",
    "weekend getaways near Dehradun",
    "hill stations near Dehradun",
    "places near Dehradun within 100 km",
    "Dehradun to Dhanaulti",
    "Dehradun to Chakrata",
  ],
  category: "Day trips",
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  image: {
    src: "/images/places/chakrata.webp",
    alt: "Green fields and hills under low clouds at Chakrata, a weekend trip from Dehradun",
    width: 1200,
    height: 675,
    credit: {
      author: "Manojpanchal90",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Chakrata.jpg",
    },
  },
  intro: [
    "**Have one day? Go to Mussoorie, Rishikesh or Paonta Sahib. Have two days? Go to Dhanaulti, Kanatal or Chakrata. Keep Lansdowne for a long weekend.** That is the short answer.",
    "For the long answer, we read what people wrote after doing these trips, also the parts that went wrong. Here are 8 places, nearest first. Staying inside the city? See our [things to do in Dehradun](/blog/things-to-do-in-dehradun).",
  ],
  sections: [
    {
      heading: "Quick list: distance and time",
      blocks: [
        {
          list: [
            "**Mussoorie and Landour:** 35 km, 1 to 1.5 hours",
            "**Rishikesh:** 45 km, 1 to 1.5 hours",
            "**Paonta Sahib:** 45 km, a little over 1 hour",
            "**Dhanaulti:** 60 km, 2 to 2.5 hours",
            "**Kanatal:** 78 km, about 3 hours",
            "**Nag Tibba:** 85 to 90 km to the base village, then you walk",
            "**Chakrata:** about 90 km, 3 to 4 hours",
            "**Lansdowne:** about 150 km, 5 hours or more",
          ],
        },
        "This is the time by car on a normal day. On weekends and holidays, add extra time.",
      ],
    },
    {
      heading: "1. Mussoorie and Landour",
      blocks: [
        "Everyone goes to [Mall Road](/places/mussoorie-mall-road). If you want a quiet day, walk in Landour instead. Two travellers who were in Dehradun for work took an early bus up, then a cab to Lal Tibba, and did the rest on foot. They remembered the old houses, the empty roads and the walnut cake from Sister's Bazaar.",
        "The problem is traffic. On weekends, cars can be stuck for hours and parking is hard to find. So leave early, or take the bus. Our [Dehradun to Mussoorie guide](/blog/dehradun-to-mussoorie) has all the ways to go up.",
      ],
    },
    {
      heading: "2. Rishikesh",
      blocks: [
        "Good for a day by the Ganga. One visitor took a scooter on rent for the day, went to Neer waterfall, ate Maggi there, and reached Triveni Ghat for the evening aarti. They loved the aarti. But it was June, and the heat and the traffic jam made them so tired that they had to take a hotel room for 3 hours just to rest.",
        "Know these things before you go:",
        {
          list: [
            "**Ram Jhula is closed,** also for walking. It has been under repair since July 2026, and we found no reopening date. Use Janki Setu to cross the river.",
            "**The Beatles Ashram may be closed.** Local guides say it is shut for renovation. Ask before you plan your day around it.",
            "**Haridwar Kumbh is coming.** Most listings say 14 January to 20 April 2027. Expect a big crowd in Haridwar and Rishikesh, mostly on the main snan days.",
          ],
        },
      ],
    },
    {
      heading: "3. Paonta Sahib and Asan Barrage",
      blocks: [
        "Not many people think of this one, but it is an easy day trip. Paonta Sahib is just across the border in Himachal. There is a big, peaceful gurudwara next to the Yamuna, and you can eat langar there.",
        "One person did it alone on a rented bike. The last 10 km after Herbertpur, with forest on the side and a canal next to the road, was a lovely ride. The bike was new to them though, and their shoulder was hurting by the end. So take a short test ride first.",
        "In winter, also stop at [Asan Barrage](/places/asan-barrage), which is on the same side of Dehradun. Ducks and other birds come here from far away. Go early in the morning.",
      ],
    },
    {
      heading: "4. Dhanaulti",
      blocks: [
        "Go here for tall deodar trees, cold air and less noise than Mussoorie. Most people walk in the Eco Park and then climb to Surkanda Devi temple. The climb is short but steep. There is also a ropeway, about ₹110 one way, but websites show different prices, so carry some extra cash.",
        "**Ask about the last bus back.** On the way back, one traveller reached Suwakholi and found that the last bus had already gone. The only hotel there was full, and there was no cab. In the end, a stranger gave them a lift to Dehradun.",
        "The bus is also slow. It took the same traveller about 4 hours to come up from Dehradun. If you want to see everything, stay one night.",
      ],
    },
    {
      heading: "5. Kanatal and Tehri Lake",
      blocks: [
        "Kanatal is a small place after Dhanaulti. There is not much to do here, and that is why people like it. Four friends who came on bikes in September 2019 liked how quiet it was, and got a double room for ₹900 even on a weekend. Prices will be higher now.",
        "They also went to Tehri Lake for a banana boat ride. It is only about 30 km from Kanatal, but the hill road takes around 1.5 hours.",
      ],
    },
    {
      heading: "6. Nag Tibba",
      blocks: [
        "This one is for people who like to walk. You drive to Pantwari village, trek up through the forest, and most people sleep one night in a tent. On a clear day you can see a long line of snow peaks. If it is your first trek, go with a group. Read our [Nag Tibba guide](/places/nag-tibba).",
      ],
    },
    {
      heading: "7. Chakrata and Tiger Falls",
      blocks: [
        "[Chakrata](/places/chakrata) is quiet and green, with big hill views. [Tiger Falls](/places/tiger-falls) is nearby. Some travellers who rented a bike in Dehradun swam in the pool there. A local family near Lokhandi also gave them dinner at home, and lent them warm coats. It was April, and they still needed two blankets at night.",
        "But they almost ran out of petrol. **Fill your tank at Vikasnagar or Kalsi.** Also, Google Maps said 3 hours and it took them 4. After Vikasnagar the road is narrow with sharp turns, so reach before dark.",
        "No car? Travellers take a bus to Vikasnagar, and then a shared jeep to Chakrata. Go in the morning. On the way, you can also stop at the [Ashoka rock edict in Kalsi](/places/kalsi-ashoka-edict).",
      ],
    },
    {
      heading: "8. Lansdowne",
      blocks: [
        "A clean, calm army town with old churches, a small lake called Bhulla Tal, and a sunset point called Tip n Top. Someone who was living in Dehradun went for a weekend and loved the road most of all. Their phone had no network, and they were happy about it.",
        "Their drive took around 7 hours, much more than the 5 hours that websites show. So don't try it in one day. Hotels get full on weekends, so book before you leave.",
      ],
    },
    {
      heading: "Which one should you pick?",
      blocks: [
        {
          list: [
            "**With parents:** Paonta Sahib or Mussoorie",
            "**With friends, for one day:** Rishikesh",
            "**For peace:** Kanatal, Chakrata or Lansdowne",
            "**For a trek:** Nag Tibba",
            "**For snow:** Dhanaulti or Chakrata, mostly in January. See [where to find snow near Dehradun](/blog/snowfall-near-dehradun)",
            "**For animals:** a jeep safari in [Rajaji National Park](/places/rajaji-national-park), open from mid-November to mid-June",
            "**Only half a day:** [Maldevta](/blog/maldevta-dehradun), [Sahastradhara](/blog/sahastradhara-dehradun) or [Robber's Cave](/blog/robbers-cave-dehradun)",
          ],
        },
      ],
    },
    {
      heading: "Small tips that save the trip",
      blocks: [
        {
          list: [
            "**Start early.** Less traffic, and you drive the hills in daylight.",
            "**Go on a weekday** if you can.",
            "**Ask a local about the way.** One person going to Dhanaulti saw a 3 km walk on Google Maps. A local told them it was 10 km.",
            "**Carry a warm jacket and some cash,** even in summer.",
            "**Be careful from July to mid-September.** Rain can bring landslides and close the hill roads.",
          ],
        },
      ],
    },
    {
      heading: "Nobody to go with?",
      blocks: [
        "It happens a lot, mostly when you are new in the city. Ask in the [DoonMeet public chat](/chat) who is free this weekend, or look at [DoonMeet Events](/events). You can also make your own trip plan there and see who joins. For the first time, meet in a public place and tell someone at home where you are going.",
      ],
    },
  ],
  faqs: [
    {
      q: "Which is the best place to visit near Dehradun for one day?",
      a: "Mussoorie, Rishikesh and Paonta Sahib are the easiest. All three are around 35 to 45 km away, so you can go in the morning and come back at night.",
    },
    {
      q: "Which hill station is nearest to Dehradun?",
      a: "Mussoorie. It is about 35 km away and takes 1 to 1.5 hours on a normal day. Weekends can take much longer.",
    },
    {
      q: "Where can I go near Dehradun for 2 days?",
      a: "Dhanaulti, Kanatal and Chakrata are good for one night. If you like trekking, go to Nag Tibba.",
    },
    {
      q: "Which place near Dehradun is less crowded?",
      a: "Kanatal, Chakrata and Lansdowne are much quieter than Mussoorie. Long weekends can still get busy, so book your stay early.",
    },
    {
      q: "Can I visit these places without a car?",
      a: "Yes. Buses go to Mussoorie and Rishikesh through the day. For Chakrata, take a bus to Vikasnagar and then a shared jeep. For Dhanaulti, ask about the last bus back before you go.",
    },
    {
      q: "Is Ram Jhula in Rishikesh open?",
      a: "No, not when we checked on 25 December 2026. It has been closed for repairs since July 2026, also for people walking. Use Janki Setu to cross the river.",
    },
  ],
};

export default post;
