import type { Metadata } from "next";

import { Fit } from "@/components/sections/Fit";
import { Faq } from "@/components/sections/Faq";
import { Features } from "@/components/sections/Features";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { SmoothAnchors } from "@/components/nav/SmoothAnchors";
import { WorksWith } from "@/components/sections/WorksWith";
import { YoursPrivacy } from "@/components/sections/YoursPrivacy";
import {
  QeeplPresenceFormSentinel,
  QeeplPresenceStaticSection,
} from "@/components/presence/QeeplPresence";
import { JsonLd } from "@/components/seo/JsonLd";
import { copy } from "@/content/copy";
import { pageMeta } from "@/lib/page-meta";
import { homeGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMeta({
  path: "/",
  title: { absolute: copy.meta.title },
  description: copy.meta.description,
  ogTitle: copy.meta.ogTitle,
  ogDescription: copy.meta.ogDescription,
});

export default function HomePage() {
  return (
    <main id="top">
      {/* Structured data for the home page only: WebSite, the app, the
          studio and the FAQ (src/lib/structured-data.ts). */}
      <JsonLd data={homeGraph()} />
      <SmoothAnchors />
      <Hero />
      <hr className="section-divider" />
      <HowItWorks />
      <hr className="section-divider" />
      <YoursPrivacy />
      <hr className="section-divider" />
      <Fit />
      <hr className="section-divider" />
      <WorksWith />
      <hr className="section-divider" />
      <Features />
      <hr className="section-divider" />
      {/* Sentinel before the FAQ: the corner orb unfolds into the download
          card while the visitor is still reading the FAQ. Zero height. */}
      <QeeplPresenceFormSentinel />
      <Faq />
      {/* Reduced-motion fallback: when the corner morph chain is off, this
          inline section carries the download CTA in page flow. Renders
          null when motion is enabled. */}
      <QeeplPresenceStaticSection />
      <Footer />
    </main>
  );
}
