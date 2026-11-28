import { z } from "zod";
import { PUSH_ENDPOINT_MAX, isAllowedPushEndpoint } from "@/lib/pushEndpoint";

// Push subscription keys are base64url (p256dh ≈ 87 chars, auth ≈ 22).
const pushKey = z
  .string()
  .min(16, "Invalid subscription key.")
  .max(200, "Invalid subscription key.")
  .regex(/^[A-Za-z0-9_-]+={0,2}$/, "Invalid subscription key.");

export const pushSubscribeSchema = z.object({
  endpoint: z
    .string()
    .refine(isAllowedPushEndpoint, "This browser's push service isn't supported."),
  keys: z.object({ p256dh: pushKey, auth: pushKey }),
});

export const pushUnsubscribeSchema = z.object({
  endpoint: z.string().min(1).max(PUSH_ENDPOINT_MAX),
});
