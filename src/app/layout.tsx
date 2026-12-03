import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";

import { MotionProvider } from "@/components/providers/MotionProvider";
import { PauseOffscreen } from "@/components/providers/PauseOffscreen";
import { QeeplPresenceProvider } from "@/components/presence/QeeplPresence";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieConsentButton } from "@/components/consent/CookieConsentButton";
import { BackToHomeBtn } from "@/components/ui/BackToHomeBtn";
import { Nav } from "@/components/sections/Nav";

import { copy } from "@/content/copy";
import { SITE_URL, withBase } from "@/lib/base-path";

import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexSerif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-serif",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  // Title template: child pages set their own title and Next.js wraps it.
  title: {
    default: copy.meta.title,
    template: "%s | Qeepl",
  },
  description: copy.meta.description,
  applicationName: "Qeepl",
  authors: [{ name: "Qeepl", url: `${SITE_URL}/` }],
  creator: "Qeepl",
  publisher: "Qeepl",
  keywords: [
    "qeepl",
    "mac canvas for terminals",
    "infinite canvas terminal",
    "claude code mac app",
    "codex mac app",
    "run multiple ai agents",
    "terminal multiplexer mac",
    "agent task board",
    "mcp canvas",
  ],
  category: "developer tools",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    type: "website",
    locale: "en_US",
    siteName: "Qeepl",
    url: `${SITE_URL}/`,
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Qeepl. Every agent in sight. Terminals and notes on one endless canvas on your Mac.",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    images: [`${SITE_URL}/og-image.png`],
  },
  icons: {
    icon: [
      { url: withBase("/icon.svg"), type: "image/svg+xml" },
      { url: withBase("/favicon-32.png"), sizes: "32x32", type: "image/png" },
      { url: withBase("/favicon-16.png"), sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: withBase("/apple-icon.png"), sizes: "180x180", type: "image/png" }],
    shortcut: [withBase("/favicon.ico")],
  },
  manifest: withBase("/manifest.webmanifest"),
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
  other: {
    // Browser UI colour matches --color-bg.
    "theme-color": "#ffffff",
  },
};

// JSON-LD structured data: SoftwareApplication + Organization + WebSite +
// FAQPage, one <script type="application/ld+json"> in the head.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Qeepl",
      url: `${SITE_URL}/`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS 14 or later (Apple Silicon)",
      description: copy.meta.description,
      image: `${SITE_URL}/og-image.png`,
      softwareVersion: "0.4.336",
      downloadUrl: `${SITE_URL}/install/`,
      featureList: copy.features.cells.map((c) => c.heading).join(", "),
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Qeepl",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: ["https://github.com/halinskiy/qeepl-updates"],
      email: copy.support.email,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: copy.support.email,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: `${SITE_URL}/`,
      name: "Qeepl",
      publisher: { "@id": `${SITE_URL}/#org` },
      inLanguage: "en",
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: copy.faq.items.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

// Synchronous pre-hydration script: read `?motion=0` and `prefers-reduced-motion`
// before first paint and set <html data-motion="off"> so global CSS short-circuits
// any motion (including native CSS animation-timeline scroll-driven work). Runs
// before any React work so AudienceLine words never flash in their initial state.
const MOTION_BOOTSTRAP_SCRIPT = `(function(){try{var s=new URLSearchParams(location.search).get('motion')==='0';var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(s||r){document.documentElement.dataset.motion='off';}}catch(e){}})();`;

// Keep the browser's native back/forward scroll restoration ON. The footer
// links (Contact, legal) are full-page navigations on this static export; the
// browser remembers the scroll position and restores it on Back. The Next
// runtime can flip history.scrollRestoration to 'manual'; this forces it back
// to 'auto' on every load and on bfcache restore so Back returns you to where
// you were, not the top of the page.
const SCROLL_RESTORATION_SCRIPT = `(function(){try{if('scrollRestoration' in history){history.scrollRestoration='auto';addEventListener('pageshow',function(){history.scrollRestoration='auto';});}}catch(e){}})();`;

// Site analytics are off by default. They load only when a Clarity ID or a
// Plausible domain is configured at build time AND the visitor clicks
// Accept in the cookie banner (src/components/consent/ConsentProvider.tsx).
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={copy.meta.lang}
      className={`${plexSans.variable} ${plexSerif.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {CLARITY_ID && (
          <link rel="preconnect" href="https://www.clarity.ms" crossOrigin="" />
        )}
        {PLAUSIBLE_DOMAIN && (
          <link rel="preconnect" href="https://plausible.io" crossOrigin="" />
        )}
        {/* Structured data: SoftwareApplication + Organization + WebSite.
         * Inline before scripts so Googlebot encounters it early in HEAD. */}
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: MOTION_BOOTSTRAP_SCRIPT }}
        />
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: SCROLL_RESTORATION_SCRIPT }}
        />
      </head>
      <body>
        <PauseOffscreen />
        <Nav />
        <MotionProvider>
          <QeeplPresenceProvider>{children}</QeeplPresenceProvider>
        </MotionProvider>
        {/* Consent banner. Renders only when site analytics are
            configured and no decision is stored yet. */}
        <ConsentProvider />
        {/* Bottom-left cookie-preferences trigger, only when site
            analytics are configured. */}
        <CookieConsentButton />
        {/* Persistent top-left back-to-home affordance. Mirror of the
            cookie trigger -- same ghost circle, opposite corner.
            Renders on every page except home (the component decides). */}
        <BackToHomeBtn />
      </body>
    </html>
  );
}
