import { Suspense } from "react";
import Link from "next/link";
import { getAllPlacesWithRatings } from "@/lib/places";
import PlacesExplorer from "@/components/places/PlacesExplorer";
import PageHeader from "@/components/shared/PageHeader";
import IntroFaq from "@/components/shared/IntroFaq";
import { pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Places to Visit in Dehradun: Local Guide & Reviews",
  description:
    "FRI, Robber's Cave, Sahastradhara, Clock Tower and day trips to Mussoorie and Chakrata: places to visit in Dehradun with local tips and honest reviews.",
  path: "/places",
  keywords: [
    "places to visit in Dehradun",
    "Dehradun tourist places",
    "things to do in Dehradun",
    "places near Dehradun",
    "Dehradun nature spots",
  ],
});
export const dynamic = "force-dynamic";

// Plain-text answers: they go into the FAQPage schema as-is. Facts come from
// the place pages (each researched when it was added).
const FAQS = [
  {
    q: "What are the best places to visit in Dehradun?",
    a: "Local favourites include the Forest Research Institute, Robber's Cave, Sahastradhara, the Clock Tower and Paltan Bazaar, Mindrolling Monastery and the cafes on Rajpur Road. Mussoorie is about an hour away for a day trip.",
  },
  {
    q: "How many days do I need for Dehradun?",
    a: "Two days cover the main city spots comfortably. Add a day or two if you also want Mussoorie, Chakrata or a safari in Rajaji National Park.",
  },
  {
    q: "What is the best time to visit Dehradun?",
    a: "October to March is the most comfortable for sightseeing. The monsoon makes everything green, but rivers rise fast in heavy rain, so stay away from riverbeds and hill roads on those days.",
  },
  {
    q: "Which places near Dehradun are good for a day trip?",
    a: "Mussoorie and Kempty Falls, Chakrata and Tiger Falls, the Kalsi Ashoka rock edict and a jeep safari in Rajaji National Park.",
  },
];

const linkClass = "font-medium text-primary-fg hover:underline";

export default async function PlacesPage() {
  const places = await getAllPlacesWithRatings();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-8 sm:px-6 sm:pt-8">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Places", path: "/places" }])} />

      <PageHeader
        title="Places in Dehradun"
        description="Clock Tower, Robber's Cave, cafes and weekend spots, reviewed by people who've been there."
      />

      <Suspense fallback={null}>
        <PlacesExplorer places={places} />
      </Suspense>

      <IntroFaq
        id="places-about"
        heading="Places to visit in Dehradun, picked by locals"
        faqs={FAQS}
        intro={
          <>
            <p>
              Dehradun sits in the Doon Valley, with the Himalayan foothills on one side and the Shivalik hills on the
              other. Inside the city you have history and food: the{" "}
              <Link href="/places/clock-tower" className={linkClass}>
                Clock Tower
              </Link>{" "}
              and{" "}
              <Link href="/places/paltan-bazaar" className={linkClass}>
                Paltan Bazaar
              </Link>
              , the grand{" "}
              <Link href="/places/fri" className={linkClass}>
                Forest Research Institute
              </Link>{" "}
              and the cafes of{" "}
              <Link href="/places/rajpur-road" className={linkClass}>
                Rajpur Road
              </Link>
              . A short ride out, there&apos;s water everywhere:{" "}
              <Link href="/places/robbers-cave" className={linkClass}>
                Robber&apos;s Cave
              </Link>
              ,{" "}
              <Link href="/places/sahastradhara" className={linkClass}>
                Sahastradhara
              </Link>{" "}
              and{" "}
              <Link href="/places/maldevta" className={linkClass}>
                Maldevta
              </Link>
              .
            </p>
            <p>
              Every place here has local tips on how to reach it and when to go, plus reviews from people who have
              actually been there. Planning a weekend? Start with our{" "}
              <Link href="/blog/things-to-do-in-dehradun" className={linkClass}>
                list of things to do in Dehradun
              </Link>{" "}
              or the{" "}
              <Link href="/blog/dehradun-to-mussoorie" className={linkClass}>
                Dehradun to Mussoorie guide
              </Link>
              . Going a little further? See{" "}
              <Link href="/blog/places-to-visit-near-dehradun" className={linkClass}>
                places to visit near Dehradun
              </Link>{" "}
              and, in winter,{" "}
              <Link href="/blog/snowfall-near-dehradun" className={linkClass}>
                where to find snowfall near Dehradun
              </Link>
              . We also read what visitors say about{" "}
              <Link href="/blog/robbers-cave-dehradun" className={linkClass}>
                Robber&apos;s Cave entry fee and water
              </Link>{" "}
              and{" "}
              <Link href="/blog/sahastradhara-dehradun" className={linkClass}>
                Sahastradhara after the flood
              </Link>
              . Not sure when to come? Check{" "}
              <Link href="/blog/dehradun-weather-by-month" className={linkClass}>
                Dehradun weather by month
              </Link>
              .
            </p>
          </>
        }
      />
    </div>
  );
}
