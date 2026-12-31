// Longer local guides for the place pages that get the most Google
// impressions (/places/[slug]). Shown under "Highlights", with an FAQ that
// also goes into the FAQPage schema. Places without an entry render exactly
// as before. Content lives in code (not the DB) so it's reviewed in git.
//
// Writing rules: simple English with a light local touch, short sentences,
// only facts we found a source for (checked on `updatedAt`), no em-dashes.
// Nothing that goes stale fast (cafe names, prices, whether the Clock Tower's
// clocks are running this month). A link to another page on the site is
// written as [label](/path); FAQ answers stay plain text.

export interface PlaceGuideSection {
  heading: string;
  paragraphs: string[];
}

export interface PlaceGuideFaq {
  q: string;
  a: string;
}

export interface PlaceGuide {
  sections: PlaceGuideSection[];
  faqs: PlaceGuideFaq[];
  /** When the facts were last checked, YYYY-MM-DD. */
  updatedAt: string;
}

const GUIDES: Record<string, PlaceGuide> = {
  "rajpur-road": {
    sections: [
      {
        heading: "From Clock Tower to the foot of the hills",
        paragraphs: [
          "Rajpur Road starts near the [Clock Tower](/places/clock-tower) and runs north to Rajpur, where the climb to Mussoorie begins. On the way you pass Gandhi Park, the small Astley Hall shopping arcade, Pacific Mall at Jakhan and the Sai Darbar temple, known for its evening aarti. The further north you go, the greener and quieter it gets.",
        ],
      },
      {
        heading: "Old Rajpur and the Kipling Trail",
        paragraphs: [
          "Long before the motor road, people walked or rode up to Mussoorie from Rajpur on a bridle path. That path survives as the Kipling Trail, named after Rudyard Kipling, who walked it, and Ruskin Bond has written about the people on this road too.",
          "The trail starts near the Shahanshahi Ashram in Rajpur, is about 9 km long and takes most walkers 2 to 3 hours uphill. Start early, carry water and wear proper shoes.",
        ],
      },
      {
        heading: "Things to do on Rajpur Road",
        paragraphs: [
          "Cafe hopping is the main event: a slow coffee, Tibetan momos and thukpa, or something from a bakery. Mornings are for a walk or jog in Gandhi Park, evenings for shopping at the mall or small local stores. [Malsi Deer Park](/places/malsi-deer-park) (Dehradun Zoo) is a short drive further up the Mussoorie road.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "Weekend evenings get crowded, and traffic slows near the malls. Go on a weekday if you want a calm table. Parking on the main road is limited, so a Vikram or e-rickshaw is often easier. Both run along most of the road, and so do city buses.",
        ],
      },
    ],
    faqs: [
      {
        q: "Where does Rajpur Road start and end?",
        a: "It starts near the Clock Tower in the city centre and runs north to Rajpur, at the foot of the Mussoorie hills.",
      },
      {
        q: "What is Rajpur Road famous for?",
        a: "Cafes, Tibetan food and shopping, from big brands to small local stores. It also leads to Old Rajpur and the Kipling Trail.",
      },
      {
        q: "How do I get to Rajpur Road?",
        a: "Vikrams, e-rickshaws and city buses run along it from the Clock Tower side.",
      },
      {
        q: "Can you walk from Rajpur to Mussoorie?",
        a: "Yes, on the Kipling Trail. It's about 9 km uphill and takes most people 2 to 3 hours. Start early and carry water.",
      },
    ],
    updatedAt: "2026-12-05",
  },

  maldevta: {
    sections: [
      {
        heading: "Where the Song and Bandal rivers meet",
        paragraphs: [
          "Maldevta sits east of the city, about 13 km from the [Clock Tower](/places/clock-tower) via Raipur, roughly a 35 to 45 minute drive. This is where the Bandal river joins the Song, and the valley opens up into fields with forested hills all around. It feels like a village outing, and you're still back in town by evening.",
        ],
      },
      {
        heading: "Things to do in Maldevta",
        paragraphs: [
          "Spread a mat by the river for a picnic. From Maldevta bridge, a kachcha path follows the Song upstream to a small waterfall about 1.3 km away, an easy 15 to 20 minute walk. It is full only in the rainy season and for some time after it, and a visitor found it dry in November 2026. Read what to expect at the [Maldevta waterfall](/blog/maldevta-dehradun) before you go.",
          "History lovers can look for the old Kalanga canal, one of the few surviving pieces of Dehradun's old canal network. Riverside camps and resorts nearby offer stays if you want to make a day of it.",
        ],
      },
      {
        heading: "Safety in the monsoon",
        paragraphs: [
          "The rivers here can rise very fast. In August 2022, heavy rain caused flash floods in Maldevta and nearby villages, washing away roads and homes. In September 2025, a flood took away a big part of the road between Raipur and Maldevta. In the monsoon, check the forecast, stay off the riverbed and never cross fast-flowing water. If it's raining up in the hills, stay on high ground.",
        ],
      },
      {
        heading: "Getting there",
        paragraphs: [
          "A bike or car is easiest. By public transport, take a Vikram, Tata Magic or city bus towards Raipur and Maldevta. You may need to change on the way. Carry snacks and water, and take your trash back with you.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is there an entry fee for Maldevta?",
        a: "No. Maldevta is an open riverside area and there is no ticket.",
      },
      {
        q: "How far is Maldevta from Dehradun?",
        a: "About 13 km from the Clock Tower via Raipur, 35 to 45 minutes by road.",
      },
      {
        q: "Is there a waterfall at Maldevta?",
        a: "Yes, a small one about 1.3 km upstream from Maldevta bridge, an easy 15 to 20 minute walk along the river. It can be almost dry in winter and summer.",
      },
      {
        q: "Is it safe to visit Maldevta in the monsoon?",
        a: "Go with care. The river can rise suddenly in heavy rain, as the August 2022 floods showed. Stay away from the riverbed on rainy days.",
      },
      {
        q: "What is the best time to visit Maldevta?",
        a: "October to March for pleasant weather. In summer the river is a cool escape, but only step in where the water is calm and shallow.",
      },
    ],
    updatedAt: "2026-12-31",
  },

  "clock-tower": {
    sections: [
      {
        heading: "The story of Ghanta Ghar",
        paragraphs: [
          "Work on the tower began in 1948, a year after independence, with freedom fighter Sarojini Naidu laying the foundation stone. It was finished in 1953 and inaugurated by Lal Bahadur Shastri, then India's Railways Minister. Lala Sher Singh built it in memory of his father, Lala Balbir Singh, so it's also called the Balbir Clock Tower.",
        ],
      },
      {
        heading: "Six sides, six clocks",
        paragraphs: [
          "The tower is hexagonal, with a clock on each of its six faces. Local histories say the original clocks came from Switzerland. In September 2025 it got a makeover with an automatic lighting system, so it glows after dark now.",
        ],
      },
      {
        heading: "Around the Clock Tower",
        paragraphs: [
          "Ghanta Ghar is the city's busiest junction. [Rajpur Road](/places/rajpur-road) starts here and Chakrata Road heads west, while Paltan Bazaar, Dehradun's main market, fills the lanes beside it with clothes, bags and street food. Evening is when it's most alive.",
        ],
      },
      {
        heading: "Visiting tips",
        paragraphs: [
          "There's no ticket and no fixed timing. Parking is hard, so come by auto, e-rickshaw or on foot. It's about 2 km from Dehradun railway station. Mornings are calm and good for photos, and evenings bring the lights and the market crowd. Keep an eye on your bag in the rush.",
        ],
      },
    ],
    faqs: [
      {
        q: "Who built the Clock Tower in Dehradun?",
        a: "Lala Sher Singh, in memory of his father Lala Balbir Singh. Sarojini Naidu laid the foundation stone in 1948.",
      },
      {
        q: "When was Ghanta Ghar built?",
        a: "Work began in 1948 and finished in 1953, when Lal Bahadur Shastri inaugurated it.",
      },
      {
        q: "How many clocks does the Clock Tower have?",
        a: "Six, one on each face of the six-sided tower.",
      },
      {
        q: "Is there an entry fee for the Clock Tower?",
        a: "No. It's a public landmark, free to see any time.",
      },
    ],
    updatedAt: "2026-12-05",
  },

  "asan-barrage": {
    sections: [
      {
        heading: "Uttarakhand's first Ramsar site",
        paragraphs: [
          "The Asan Conservation Reserve covers about 444 hectares along the Asan river, down to where it meets the Yamuna. The barrage here was built in 1967, and over the years the slow water and silt behind it turned into marshes and shallow pools, exactly what waterbirds love. In 2020 it became Uttarakhand's first Ramsar site, a wetland of international importance.",
        ],
      },
      {
        heading: "Birds to look for",
        paragraphs: [
          "More than 300 bird species have been recorded at the reserve. In winter, migratory ducks arrive in big numbers, including the rusty orange Ruddy Shelduck and the Red-crested Pochard. The critically endangered Red-headed Vulture has been seen here too, and a single winter bird count has logged over a hundred species in one day.",
        ],
      },
      {
        heading: "Tips for a good birding morning",
        paragraphs: [
          "Reach early, ideally around sunrise, when birds are most active and the light is soft. Carry binoculars or a zoom lens, wear muted colours and keep your voice low. Don't feed the birds or walk up to the water's edge where they rest. Winter mornings here can be foggy and cold, so layer up.",
        ],
      },
      {
        heading: "Getting there",
        paragraphs: [
          "Asan Barrage is near Dhalipur, on the Vikasnagar side of Dehradun district. A car or cab is the easiest way. Since you're already out west, you can add the [Kalsi Ashoka rock edict](/places/kalsi-ashoka-edict), on the road towards Chakrata, to the same trip.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is Asan Barrage famous?",
        a: "It is Uttarakhand's first Ramsar site, a protected wetland where thousands of migratory waterbirds spend the winter.",
      },
      {
        q: "What is the best time to visit Asan Barrage?",
        a: "Roughly November to February, when the migratory ducks are here. Early mornings are best for both birds and light.",
      },
      {
        q: "How many bird species are found at Asan?",
        a: "More than 300 species have been recorded at the Asan Conservation Reserve, and winter bird counts have logged over a hundred species in a single day.",
      },
      {
        q: "Where is Asan Barrage?",
        a: "Near Dhalipur on the Vikasnagar side of Dehradun district, where the Asan river meets the Yamuna.",
      },
    ],
    updatedAt: "2026-12-05",
  },

  "robbers-cave": {
    sections: [
      {
        heading: "What to expect inside",
        paragraphs: [
          "From the parking area it's a walk of around a kilometre, past small stalls, to the cave entrance. Then the fun starts: you wade upstream through cold, ankle to knee-deep water between tall rock walls. The cave is roughly 600 m long, but most people go 200 to 300 m in, up to a small waterfall, and turn back.",
        ],
      },
      {
        heading: "What to wear and carry",
        paragraphs: [
          "Wear shorts or pants you can roll up, and sandals or floaters with a good grip, because the rocks under the water are slippery. Sandals are available on rent near the entrance, along with lockers and changing rooms. Keep your phone in a zip-lock pouch and carry some cash, since the ticket counter may not take cards.",
        ],
      },
      {
        heading: "When to go, and when not to",
        paragraphs: [
          "Hot summer afternoons are the most fun, and weekday mornings are the least crowded. Skip it on days of heavy rain: the stream can rise suddenly, and the narrow gorge leaves nowhere to step aside.",
        ],
      },
      {
        heading: "Getting there",
        paragraphs: [
          "Robber's Cave is about 8 km from the city centre, near Anarwala village. Shared Vikrams run from the Clock Tower side, or take an auto or cab. [Tapkeshwar Temple](/places/tapkeshwar-temple) in Garhi Cantt is on the same side of town, so you can cover both in one outing.",
        ],
      },
    ],
    faqs: [
      {
        q: "How long does a visit to Robber's Cave take?",
        a: "Plan for a couple of hours, including the walk from the parking area to the cave and some time in the water.",
      },
      {
        q: "Is there an entry fee for Robber's Cave?",
        a: "Yes, there's a small entry fee, and the counter may accept cash only. Fees and timings change, so check at the gate.",
      },
      {
        q: "Do you have to walk in water at Robber's Cave?",
        a: "Yes. A stream runs through the cave, so expect ankle to knee-deep water. Wear sandals and clothes that can get wet.",
      },
      {
        q: "Is Robber's Cave safe in the monsoon?",
        a: "Avoid it on days of heavy rain, when the water can rise suddenly inside the narrow gorge.",
      },
    ],
    updatedAt: "2026-12-05",
  },

  "khalanga-war-memorial": {
    sections: [
      {
        heading: "The Battle of Nalapani, 1814",
        paragraphs: [
          "In October 1814, at the very start of the Anglo-Nepalese War, British troops marched on the Gorkha fort of Khalanga on Nalapani hill. Its commander, Balbhadra Kunwar, had only a small force against a much larger army. In the first assault on 31 October, the British commander, Major-General Robert Rollo Gillespie, was killed, and the defenders held out against repeated attacks after that.",
        ],
      },
      {
        heading: "A memorial to both sides",
        paragraphs: [
          "After the battle, the British raised twin obelisks near Sahastradhara Road. One remembers Gillespie and his men; the other honours Balbhadra and his Gorkha soldiers as brave opponents, which is very rare for a war memorial. Up on the hill, the ruins of the old fort and a newer memorial column mark where the fighting took place.",
        ],
      },
      {
        heading: "Khalanga Mela",
        paragraphs: [
          "Every year the memorial hosts a fair that celebrates Gorkha history and culture, and it has been running for over four decades. It's a good time to visit if you want music, food and the story told by the community itself.",
        ],
      },
      {
        heading: "Visiting tips",
        paragraphs: [
          "The twin memorial is small and quick to see, so pair it with [Sahastradhara](/places/sahastradhara), further along the same road. Mornings are pleasant. Opening hours can change, so check locally before planning a special trip.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is the Khalanga War Memorial special?",
        a: "It's a rare memorial where the British also honoured the enemy they fought: Balbhadra Kunwar and his Gorkha soldiers.",
      },
      {
        q: "When was the Battle of Nalapani?",
        a: "In late 1814, at the start of the Anglo-Nepalese War. The first British assault on the fort was on 31 October 1814.",
      },
      {
        q: "Where is the Khalanga War Memorial?",
        a: "On Sahastradhara Road in Dehradun, roughly 5 km from the city centre, with the old fort site on Nalapani hill above it.",
      },
      {
        q: "What is the Khalanga Mela?",
        a: "A yearly fair at the memorial that celebrates Gorkha history and culture.",
      },
    ],
    updatedAt: "2026-12-05",
  },

  "mussoorie-mall-road": {
    sections: [
      {
        heading: "Walking the Mall",
        paragraphs: [
          "Mall Road runs between Library Chowk, also called Gandhi Chowk, and the Kulri side of town. It's best done on foot: shops, bakeries and cafes on one side, the valley dropping away on the other, and benches where you can sit and watch the lights come on below in the evening.",
        ],
      },
      {
        heading: "A little history",
        paragraphs: [
          "Mussoorie grew around a hunting lodge built in 1823 by Frederick Young, a British army officer, and a depot for British soldiers came up at Landour a few years later. Christ Church, a little above the Mall near Library Chowk, was built in 1836 and is often called the oldest church in the Himalayan region.",
        ],
      },
      {
        heading: "Things to do nearby",
        paragraphs: [
          "Take the ropeway up to Gun Hill for wide views, or walk Camel's Back Road, about 3 km between Kulri and Library. For a longer outing, [George Everest House](/places/george-everest-house) is about 6 km from Library Chowk, and [Kempty Falls](/places/kempty-falls) is 13 to 15 km beyond Mussoorie.",
          "In winter, Landour above town is one of the first places to get snow. Read our guide to [snowfall near Dehradun](/blog/snowfall-near-dehradun) before you go.",
        ],
      },
      {
        heading: "Getting there and parking",
        paragraphs: [
          "Mussoorie is about 35 km from Dehradun, roughly an hour's drive, and longer on weekends. Vehicles pay an entry fee on Mall Road and walking is far easier anyway, so park and explore on foot. Every way up, from the bus to the Kipling Trail, is in our [Dehradun to Mussoorie guide](/blog/dehradun-to-mussoorie).",
        ],
      },
    ],
    faqs: [
      {
        q: "Is there a Mall Road in Dehradun?",
        a: "Yes, Dehradun city has its own Mall Road, but it is a different place. The famous hill walk with shops and valley views is Mall Road in Mussoorie, about 35 km away.",
      },
      {
        q: "How far is Mussoorie Mall Road from Dehradun?",
        a: "About 35 km, roughly an hour's drive. On weekends and holidays, traffic can make it much longer.",
      },
      {
        q: "Can you drive on Mussoorie Mall Road?",
        a: "Vehicles pay an entry fee at barriers on Mall Road, and it gets crowded, so most people park and walk.",
      },
      {
        q: "What is the best time to visit Mussoorie?",
        a: "March to June and October to December are the most popular. Winter can bring snow to Landour and the higher parts of town.",
      },
      {
        q: "What is there to see near Mall Road?",
        a: "Gun Hill by ropeway, Camel's Back Road, Christ Church, Landour, George Everest House and Kempty Falls.",
      },
    ],
    updatedAt: "2026-12-31",
  },

  "malsi-deer-park": {
    sections: [
      {
        heading: "From deer park to Dehradun Zoo",
        paragraphs: [
          "Malsi started in 1976 as a small forest awareness centre with just a handful of animals: three spotted deer, two barking deer, a goral, some peafowl and budgerigars. It became a recognised mini zoo in 2012 and was renamed Dehradun Zoo in 2015. Today it covers about 25 hectares in the Malsi forest, though only part of that is open to visitors.",
        ],
      },
      {
        heading: "What you'll see",
        paragraphs: [
          "Deer are still the stars, but you'll also find leopards, nilgai, emus, crocodiles and turtles, plus plenty of birds. The paths are shaded and easy, so it works for kids and older family members alike.",
        ],
      },
      {
        heading: "Visiting tips",
        paragraphs: [
          "The zoo is closed on Mondays. On other days, recent guides give the hours as about 10 am to 5 pm, and the ticket counter shuts earlier, so don't reach late in the afternoon. Mornings are best, when the animals are more active and the paths are cooler. Hours and ticket prices can change, so check before you go. Please don't feed or tease the animals.",
        ],
      },
      {
        heading: "Make a day of it",
        paragraphs: [
          "The zoo is about 10 km from the city on the Mussoorie road, so it fits neatly into a drive up the hill. [Prakasheshwar Mahadev Temple](/places/prakasheshwar-mahadev-temple) near Kuthal Gate is on the same road, and [Mussoorie](/places/mussoorie-mall-road) is about an hour away.",
        ],
      },
    ],
    faqs: [
      {
        q: "On which day is Malsi Deer Park closed?",
        a: "Monday. On other days it is open from about 10 am to 5 pm. Try to reach by early afternoon, because the ticket counter closes before the gate.",
      },
      {
        q: "Is Malsi Deer Park the same as Dehradun Zoo?",
        a: "Yes. Malsi Deer Park was renamed Dehradun Zoo in 2015, but most locals still call it Malsi.",
      },
      {
        q: "When did Malsi Deer Park start?",
        a: "In 1976, as a small forest awareness centre with a few deer and birds. It became a mini zoo in 2012.",
      },
      {
        q: "Is Malsi Deer Park good for kids?",
        a: "Yes. The paths are easy and shaded, and kids love the deer and the bigger animals.",
      },
      {
        q: "How far is Malsi Deer Park from Dehradun?",
        a: "About 10 km from the city, on the road to Mussoorie.",
      },
    ],
    updatedAt: "2026-12-31",
  },

  fri: {
    sections: [
      {
        heading: "From forest school to landmark",
        paragraphs: [
          "FRI's story starts in 1878 with a school to train forest officers. In 1906 it became the Imperial Forest Research Institute, first housed at Chand Bagh, where The Doon School stands today. It moved to its present estate in the 1920s, and the main building was inaugurated in 1929 by the Viceroy, Lord Irwin.",
        ],
      },
      {
        heading: "The main building",
        paragraphs: [
          "Designed by C.G. Blomfield, the main building mixes Greco-Roman and colonial styles, with long corridors, arches and courtyards. It's often called one of the largest brick buildings in the world, and it's the reason most people come with a camera.",
        ],
      },
      {
        heading: "Museums and the campus",
        paragraphs: [
          "Inside are several museums on forestry. The Timber Museum is a favourite: it walks you through the life of a deodar tree. Outside, the estate is huge, with wide lawns, tree-lined roads and quiet corners for a slow walk.",
        ],
      },
      {
        heading: "Visiting tips",
        paragraphs: [
          "Weekday mornings are the calmest. Entry rules, tickets and museum hours change from time to time, so check at the gate. FRI is about 5 to 6 km from the city centre on Chakrata Road, an easy auto or cab ride. Planning more? See our list of [things to do in Dehradun](/blog/things-to-do-in-dehradun).",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is FRI Dehradun famous?",
        a: "For its grand main building from 1929, its long history as a forestry institute going back to 1878, its museums and its huge green campus.",
      },
      {
        q: "When was the FRI building built?",
        a: "The main building was inaugurated in 1929. It was designed by C.G. Blomfield.",
      },
      {
        q: "Can visitors go inside FRI?",
        a: "Yes, visitors can walk around the campus and see the museums. Entry rules and timings can change, so check at the gate.",
      },
      {
        q: "Where is FRI in Dehradun?",
        a: "On Chakrata Road, about 5 to 6 km from the city centre.",
      },
    ],
    updatedAt: "2026-12-05",
  },
};

export function getPlaceGuide(slug: string): PlaceGuide | null {
  return GUIDES[slug] ?? null;
}
