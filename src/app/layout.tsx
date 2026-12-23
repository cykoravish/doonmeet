import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono, Mukta } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { ToastProvider } from "@/providers/toast-provider";
import { GoogleAnalytics } from "@next/third-parties/google";
import RegisterServiceWorker from "@/components/pwa/RegisterServiceWorker";
import JsonLd from "@/components/seo/JsonLd";
import InstagramClickTracker from "@/components/social/InstagramClickTracker";
import { INSTAGRAM } from "@/lib/social";
import { Suspense } from "react";
import DmCallMount from "@/components/call/DmCallMount";

// Fonts are self-hosted by next/font (no runtime request to Google).
// Body — Mukta, Latin subset preloaded (it's on every page).
const bodyFont = Mukta({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Hindi/Devanagari posts — same family, separate subset that is NOT
// preloaded. Its @font-face carries a unicode-range, so the browser only
// downloads it when a page actually contains Devanagari text.
const bodyFontDeva = Mukta({
  variable: "--font-body-deva",
  subsets: ["devanagari"],
  weight: ["400", "600"],
  display: "swap",
  preload: false,
});

// Headings — one variable-font file covers every weight.
const headingFont = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://doonmeet.in"),
  manifest: "/manifest.json",
  applicationName: "DoonMeet",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  title: {
    default: "DoonMeet - Meet People, Events & Communities in Dehradun",
    template: "%s | DoonMeet",
  },
  description:
    "DoonMeet is a free local community for Dehradun. Meet people nearby, find events, join communities and discover places across the Doon Valley.",
  openGraph: {
    title: "DoonMeet - Meet People, Events & Communities in Dehradun",
    description:
      "Meet people in Dehradun, find local events, join communities and discover places across the Doon Valley. Free, and made for Doon.",
    url: "https://doonmeet.in",
    siteName: "DoonMeet",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DoonMeet - Meet People, Events & Communities in Dehradun",
    description:
      "Meet people in Dehradun, find local events, join communities and discover places across the Doon Valley. Free, and made for Doon.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1310" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${bodyFont.variable} ${bodyFontDeva.variable} ${headingFont.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": "https://doonmeet.in/#website",
              name: "DoonMeet",
              alternateName: ["Doon Meet", "DoonMeet Dehradun"],
              url: "https://doonmeet.in",
              inLanguage: "en-IN",
              description:
                "A free local community for Dehradun. Meet people nearby, find events, join communities and discover places.",
              publisher: { "@id": "https://doonmeet.in/#organization" },
            },
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": "https://doonmeet.in/#organization",
              name: "DoonMeet",
              url: "https://doonmeet.in",
              logo: "https://doonmeet.in/doonmeet-light.png",
              // Official accounts, so search engines can tie them to the brand.
              sameAs: [INSTAGRAM.url],
              description:
                "DoonMeet is a local community platform for Dehradun, Uttarakhand, with events, communities, places and chat in one place.",
              areaServed: {
                "@type": "City",
                name: "Dehradun",
                containedInPlace: { "@type": "AdministrativeArea", name: "Uttarakhand, India" },
              },
            },
          ]}
        />
        {/* Captures `beforeinstallprompt` the instant it fires, which can
            happen before React hydrates and our own listener (in
            useInstallPrompt) has attached. The event only ever fires once
            per page load and isn't replayed, so without this, a fast fire
            means the "Install App" button never appears — Chrome just
            shows its own default mini-infobar instead. Stashing it on
            `window` lets useInstallPrompt pick it up on mount regardless
            of timing. Intentionally tiny and dependency-free since it runs
            before any app code. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function () {
              window.addEventListener("beforeinstallprompt", function (e) {
                e.preventDefault();
                window.__deferredInstallPrompt = e;
                window.dispatchEvent(new Event("pwa-install-ready"));
              });
              window.addEventListener("appinstalled", function () {
                window.__deferredInstallPrompt = null;
              });
            })();`,
          }}
        />
      </head>
      <body className="min-h-dvh flex flex-col">
        <RegisterServiceWorker />
        <InstagramClickTracker />
        {/* Google sign-in's provider lives in GoogleButton, so its script
            only loads on the login and signup pages. */}
        <ThemeProvider>
          <ToastProvider>
            {children}
            {/* One-to-one calls with the owner's account: rings on any page,
                survives navigation. Streams in; never blocks the page. */}
            <Suspense fallback={null}>
              <DmCallMount />
            </Suspense>
          </ToastProvider>
        </ThemeProvider>
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
      </body>
    </html>
  );
}
