import { Suspense } from "react";
import ChatTabs from "@/components/chat/ChatTabs";
import ChatAbout, { CHAT_FAQS } from "@/components/chat/ChatAbout";
import JsonLd from "@/components/seo/JsonLd";
import { getSessionUser } from "@/lib/getSessionUser";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Dehradun Chat Room: Talk to People Nearby",
  description:
    "Join DoonMeet's free public chat room to talk with people across Dehradun, or message someone one-on-one. No app needed.",
  path: "/chat",
  keywords: ["Dehradun chat", "chat with people in Dehradun", "meet people in Dehradun"],
});

export default async function ChatPage() {
  const currentUser = await getSessionUser();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: CHAT_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      {/* The chat UI is all interactive; this gives the page a real H1 for
          search engines and screen readers without adding visual chrome. */}
      <h1 className="sr-only">Dehradun public chat: talk to people nearby</h1>
      <Suspense fallback={null}>
        {/* ChatAbout is rendered here on the server and handed down, so its
            rules and FAQ are real text in the page's HTML. */}
        <ChatTabs currentUser={currentUser} about={<ChatAbout />} />
      </Suspense>
    </>
  );
}
