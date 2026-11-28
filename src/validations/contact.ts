import { z } from "zod";
import {
  CONTACT_MESSAGE_MAX,
  CONTACT_MESSAGE_MIN,
  CONTACT_NAME_MAX,
  CONTACT_TOPIC_VALUES,
} from "@/lib/contactShared";

export const contactSchema = z.object({
  topic: z.enum(CONTACT_TOPIC_VALUES, { message: "Pick what your message is about." }),
  name: z.string().trim().max(CONTACT_NAME_MAX, "Name is too long.").optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long.")
    .email("Enter a valid email so we can reply."),
  message: z
    .string()
    .trim()
    .min(
      CONTACT_MESSAGE_MIN,
      `Please write a little more (at least ${CONTACT_MESSAGE_MIN} characters).`
    )
    .max(CONTACT_MESSAGE_MAX, `Please keep it under ${CONTACT_MESSAGE_MAX} characters.`),
  /** Page the form was opened from. */
  source: z.string().trim().max(40).optional(),
  /** Honeypot — a hidden field people never see. Anything in it means a bot. */
  website: z.string().optional(),
  /** How long the form was open before sending (ms), measured in the browser. */
  elapsedMs: z.number().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
