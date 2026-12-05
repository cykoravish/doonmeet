import { z } from "zod";
import { isSolicitation, SOLICITATION_MESSAGE } from "@/lib/contentFilter";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID format");

/**
 * For public text fields: `.refine(...noAdultAds)` rejects escort /
 * adult-service ads (see src/lib/contentFilter.ts).
 */
export const noAdultAds = [(value: string) => !isSolicitation(value), { message: SOLICITATION_MESSAGE }] as const;

export const paginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z
    .string()
    .optional()
    // Junk like ?limit=abc or ?limit=-5 falls back to the default instead of NaN.
    .transform((val) => {
      const n = val ? parseInt(val, 10) : NaN;
      return Number.isFinite(n) && n > 0 ? Math.min(n, 50) : 20;
    }),
});

/**
 * A person's name, as people in India actually write it: letters from any
 * language (Hindi, Bengali, Tamil… — including their vowel signs and the
 * joiners some scripts need), spaces, and . ' ’ - (e.g. "Ravi K.",
 * "D'Souza", "Mary-Ann", "रवि कुमार"). Must start with a letter; no
 * digits, emoji or symbols. Extra spaces are squeezed out.
 */
export const personName = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name cannot exceed 50 characters")
  .regex(
    /^\p{L}[\p{L}\p{M}‌‍\s.'’-]*$/u,
    "Name can only use letters (any language), spaces and . ' -"
  )
  // Names show up everywhere (chat, posts), so spam ads can't hide here either.
  .refine(...noAdultAds)
  .transform((name) => name.replace(/\s+/g, " "));
