// Contact form shapes shared by the /contact page, the API route and emails.
// Keep this file free of server-only imports — the form imports it too.

// `hint` is the message box placeholder — it asks for exactly what we need
// to help, so there's no back-and-forth.
export const CONTACT_TOPICS = [
  {
    value: "general",
    label: "General question",
    emoji: "💬",
    hint: "Ask us anything, or share an idea for DoonMeet…",
  },
  {
    value: "bug",
    label: "Something isn't working",
    emoji: "🐞",
    hint: "What happened, on which page, and on which phone or browser?",
  },
  {
    value: "account",
    label: "Account or login help",
    emoji: "🔐",
    hint: "The email you signed up with, and what's going wrong…",
  },
  {
    value: "payment",
    label: "Payment / support",
    emoji: "☕",
    hint: "The order ID from your receipt, the amount, and what went wrong…",
  },
  {
    value: "business",
    label: "Business or partnership",
    emoji: "🤝",
    hint: "Who you are and what you have in mind…",
  },
  {
    value: "complaint",
    label: "Complaint (grievance)",
    emoji: "⚖️",
    hint: "What happened, where on DoonMeet (a link helps), and what you'd like us to do…",
  },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export const CONTACT_TOPIC_VALUES = CONTACT_TOPICS.map((t) => t.value) as [
  ContactTopic,
  ...ContactTopic[],
];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && (CONTACT_TOPIC_VALUES as string[]).includes(value);
}

export function contactTopicLabel(topic: string): string {
  return CONTACT_TOPICS.find((t) => t.value === topic)?.label ?? "Message";
}

export const CONTACT_MESSAGE_MIN = 10;
export const CONTACT_MESSAGE_MAX = 2000;
export const CONTACT_NAME_MAX = 60;

/**
 * A form filled in faster than this (ms since it appeared) is treated as a
 * bot: people need a few seconds to type even a short message.
 */
export const CONTACT_MIN_FILL_MS = 3000;

/** Short, human-friendly reference shown to the sender and in emails, e.g. "#4F2A9C". */
export function contactReference(id: string): string {
  return `#${id.slice(-6).toUpperCase()}`;
}
