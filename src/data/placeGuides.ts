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
          "Spread a mat by the river for a picnic. From Maldevta bridge, a kachcha path follows the Song upstream to a small waterfall about 1.3 km away, an easy 15 to 20 minute walk.",
          "History lovers can look for the old Kalanga canal, one of the few surviving pieces of Dehradun's old canal network. Riverside camps and resorts nearby offer stays if you want to make a day of it.",
        ],
      },
      {
        heading: "Safety in the monsoon",
        paragraphs: [
          "The rivers here can rise very fast. In August 2022, heavy rain caused flash floods in Maldevta and nearby villages, washing away roads and homes. In the monsoon, check the forecast, stay off the riverbed and never cross fast-flowing water. If it's raining up in the hills, stay on high ground.",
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
        q: "How far is Maldevta from Dehradun?",
        a: "About 13 km from the Clock Tower via Raipur, 35 to 45 minutes by road.",
      },
      {
        q: "Is there a waterfall at Maldevta?",
        a: "Yes, a small one about 1.3 km upstream from Maldevta bridge, an easy 15 to 20 minute walk along the river.",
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
    updatedAt: "2026-12-05",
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
};

export function getPlaceGuide(slug: string): PlaceGuide | null {
  return GUIDES[slug] ?? null;
}
