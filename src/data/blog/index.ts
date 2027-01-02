// All blog posts. To publish a post: add its file under ./posts and list it
// here. Freshest first is handled below, so the order here only
// matters for posts with the same updatedAt.
import type { BlogBlock, BlogPost } from "./types";
import snowfallNearDehradun from "./posts/snowfall-near-dehradun";
import bestCafesInDehradun from "./posts/best-cafes-in-dehradun";
import dehradunWeatherByMonth from "./posts/dehradun-weather-by-month";
import maldevtaDehradun from "./posts/maldevta-dehradun";
import sahastradharaDehradun from "./posts/sahastradhara-dehradun";
import robbersCaveDehradun from "./posts/robbers-cave-dehradun";
import placesToVisitNearDehradun from "./posts/places-to-visit-near-dehradun";
import thingsToDoInDehradun from "./posts/things-to-do-in-dehradun";
import dehradunToMussoorie from "./posts/dehradun-to-mussoorie";
import howToMakeFriendsInDehradun from "./posts/how-to-make-friends-in-dehradun";
import christmasNewYearDehradunMussoorie from "./posts/christmas-new-year-dehradun-mussoorie";

const POSTS: BlogPost[] = [
  snowfallNearDehradun,
  bestCafesInDehradun,
  dehradunWeatherByMonth,
  maldevtaDehradun,
  sahastradharaDehradun,
  robbersCaveDehradun,
  placesToVisitNearDehradun,
  thingsToDoInDehradun,
  dehradunToMussoorie,
  howToMakeFriendsInDehradun,
  christmasNewYearDehradunMussoorie,
];

// Freshest first: a post we just updated comes before older ones, so Home,
// /blog and Google see current guides (like snowfall in winter) at the top.
// Array.sort is stable: posts with equal dates keep the order of POSTS.
const byNewest = [...POSTS].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export function getAllPosts(): BlogPost[] {
  return byNewest;
}

export function getPost(slug: string): BlogPost | null {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

/** Posts that link to a page, e.g. "/places/chakrata" (newest first). */
export function getPostsLinkingTo(path: string): BlogPost[] {
  const marker = `](${path})`;
  return byNewest.filter((post) =>
    [...post.intro, ...post.sections.flatMap((s) => s.blocks.map(blockText))].some((text) => text.includes(marker))
  );
}

/** Posts to read next: same category first, then the freshest others. */
export function getRelatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  const others = byNewest.filter((p) => p.slug !== post.slug);
  return [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, limit);
}

const WORDS_PER_MINUTE = 200;

function blockText(block: BlogBlock): string {
  return typeof block === "string" ? block : block.list.join(" ");
}

/** Rough reading time in whole minutes (at least 1). */
export function readingMinutes(post: BlogPost): number {
  const text = [
    ...post.intro,
    ...post.sections.flatMap((s) => [s.heading, ...s.blocks.map(blockText)]),
    ...post.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** "2026-12-05" → a Date at midnight IST, for schema and the sitemap. */
export function istDate(day: string): Date {
  return new Date(`${day}T00:00:00+05:30`);
}

export type { BlogPost } from "./types";
