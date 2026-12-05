import { z } from "zod";
import { noAdultAds } from "./shared";

export const createCommunityPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Post cannot be empty")
    .max(1000, "Post cannot exceed 1000 characters")
    .refine(...noAdultAds),
});

export type CreateCommunityPostInput = z.infer<typeof createCommunityPostSchema>;