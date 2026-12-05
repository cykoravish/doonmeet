import Image from "next/image";
import Link from "next/link";
import type { RelatedPlace } from "@/lib/places";
import PhotoCreditBadge from "@/components/places/PhotoCreditBadge";

// "More places to explore" at the bottom of a place page: keeps people (and
// Google) moving between place pages. Images are below the fold, so
// next/image lazy-loads them.
export default function RelatedPlaces({ places }: { places: RelatedPlace[] }) {
  if (places.length === 0) return null;

  return (
    <section aria-labelledby="related-places-title" className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="related-places-title" className="text-xl font-extrabold">
          More places to explore
        </h2>
        <Link href="/places" className="shrink-0 text-sm font-semibold text-primary-fg hover:underline">
          All places
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {places.map((place) => (
          <li key={place._id}>
            <Link
              href={`/places/${place.slug}`}
              className="block h-full overflow-hidden rounded-[16px] border border-border bg-surface transition-colors hover:bg-surface-2"
            >
              <div className="relative aspect-[4/3] w-full bg-surface-2">
                <Image
                  src={place.image}
                  alt={place.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 240px"
                  className="object-cover"
                />
                <PhotoCreditBadge credit={place.imageCredit} />
              </div>
              <div className="p-3">
                <p className="text-[11px] font-bold tracking-wide text-primary-fg uppercase">{place.category}</p>
                <h3 className="mt-0.5 text-[15px] leading-snug font-bold">{place.title}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
