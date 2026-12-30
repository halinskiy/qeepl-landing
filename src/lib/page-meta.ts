/**
 * Per-page metadata: canonical, Open Graph and Twitter in one call.
 *
 * Next.js does not merge nested metadata objects: a page that sets only
 * `title` and `description` inherits the layout's whole `openGraph`, so
 * every subpage used to share the home page's og:url and og:title. Each
 * page builds its full set here instead.
 */

import type { Metadata } from "next";

import { SITE_URL } from "@/lib/base-path";

export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png?v=2`,
  secureUrl: `${SITE_URL}/og-image.png?v=2`,
  width: 1200,
  height: 630,
  alt: "Qeepl: agent terminals, one canvas. Terminal and note windows on the Qeepl canvas.",
  type: "image/png",
};

export type PageMetaInput = {
  /** Path under the site, with the trailing slash: "/download/". */
  path: string;
  /** Wrapped by the layout template "%s | Qeepl" unless absolute. */
  title: string | { absolute: string };
  description: string;
  /** Defaults to the full document title. */
  ogTitle?: string;
  /** Defaults to `description`. */
  ogDescription?: string;
  /** noindex, follow (the page still passes its links on). */
  noindex?: boolean;
};

/** <link rel="alternate" type="text/plain"> to llms.txt on every page,
 *  so agents reading any page find the plain-text summary. */
export const LLMS_ALTERNATE_TYPES = {
  "text/plain": [{ url: `${SITE_URL}/llms.txt`, title: "llms.txt" }],
};

export function pageUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

export function pageMeta(o: PageMetaInput): Metadata {
  const url = pageUrl(o.path);
  const fullTitle = typeof o.title === "string" ? `${o.title} | Qeepl` : o.title.absolute;
  const ogTitle = o.ogTitle ?? fullTitle;
  const ogDescription = o.ogDescription ?? o.description;
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical: url, types: LLMS_ALTERNATE_TYPES },
    openGraph: {
      type: "website",
      siteName: "Qeepl",
      locale: "en_US",
      url,
      title: ogTitle,
      description: ogDescription,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [OG_IMAGE.url],
    },
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
