// Shape of a DoonMeet blog post (/blog/[slug]). Posts live in code, one file
// each under ./posts, so every change is reviewed in git before it goes live.
//
// Inline text (paragraphs, list items) understands two small marks:
//   **bold**             → <strong>
//   [label](/some/path)  → a link to another page on the site
// FAQ answers stay plain text: they also go into the FAQPage schema.

/** A paragraph, or a bullet list. */
export type BlogBlock = string | { list: string[] };

export interface BlogSection {
  heading: string;
  blocks: BlogBlock[];
}

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogImage {
  /** Served from /public, e.g. /images/blog/<slug>.webp */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Required for photos we didn't take (Wikimedia Commons etc.). */
  credit: { author: string; license: string; licenseUrl: string | null; sourceUrl: string } | null;
}

export interface BlogPost {
  slug: string;
  /** The H1 on the page. */
  title: string;
  /** Page title without the brand (the layout adds " | DoonMeet"); keep it under ~55 characters. */
  seoTitle: string;
  /** Meta description and listing summary, ~140–160 characters. */
  description: string;
  keywords: string[];
  /** Short label shown above the title, e.g. "Day trips". */
  category: string;
  /** YYYY-MM-DD */
  publishedAt: string;
  /** YYYY-MM-DD: when the facts were last checked. */
  updatedAt: string;
  image: BlogImage | null;
  intro: string[];
  sections: BlogSection[];
  faqs: BlogFaq[];
}
