import type { Metadata } from "next";

import { LLMS_ALTERNATE_TYPES } from "@/lib/page-meta";

const TITLE = "Not found | Qeepl";
const DESCRIPTION =
  "The page you were looking for moved or never existed. Head back to the Qeepl home page.";

// No canonical and no og:url: a missing page has no address of its own.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: true },
  alternates: { canonical: null, types: LLMS_ALTERNATE_TYPES },
  openGraph: { title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const DATA_SOURCE = "src/app/not-found.tsx";

/**
 * 404 — Page not found.
 *
 * Same shell + heading typography as the rest of the standalone pages.
 * Back-to-home affordance is the shared <BackToHomeBtn /> ghost arrow
 * sitting 16 px to the left of the heading; no primary footer CTA.
 */
export default function NotFound() {
  return (
    <main
      data-component="NotFoundPage"
      data-source={DATA_SOURCE}
      className="legal-page"
    >
      <div className="page-container py-16 md:py-24">
        <div className="mx-auto max-w-[1080px]">
          <h1 className="install-page__heading">
            This page took a detour.
          </h1>
          <p className="install-page__sub">
            The path you followed moved, was renamed, or never existed.
            Nothing is wrong with the app, just with this link.
          </p>
        </div>
      </div>
    </main>
  );
}
