/**
 * JSON-LD graphs, one per page (rendered with <JsonLd> in the page body).
 *
 *   home      WebSite, WebPage, Organization (3mpq Studio),
 *             SoftwareApplication (Qeepl) and FAQPage
 *   subpages  WebPage (TechArticle for docs) and BreadcrumbList
 *   /install/ none (noindex)
 *
 * Everything is built from content/copy.json, content/facts.json and
 * content/release.json, so a new release or a text edit never needs a
 * second edit here. Server only (page dates read git).
 */

import { copy } from "@/content/copy";
import { facts } from "@/content/facts";
import { SITE_URL } from "@/lib/base-path";
import { OG_IMAGE, pageUrl } from "@/lib/page-meta";
import { pageDate } from "@/lib/page-dates";
import { release } from "@/lib/release";
import { PAGES, type PageKey } from "@/lib/site-pages";
import { STUDIO_NAME, STUDIO_URL } from "@/lib/site";

const CONTEXT = "https://schema.org";
const HOME_URL = `${SITE_URL}/`;
export const ORG_ID = `${STUDIO_URL}#org`;
export const WEBSITE_ID = `${HOME_URL}#website`;
export const SOFTWARE_ID = `${HOME_URL}#software`;

/** Inline reference to the studio, with its name for parsers that do not
 *  follow @id across pages. */
const ORG_REF = { "@type": "Organization", "@id": ORG_ID, name: STUDIO_NAME, url: STUDIO_URL };

type FeatureCell = { heading: string; body: string; image?: string; imageAlt?: string };

function featureCells(): FeatureCell[] {
  return (copy.features.cells as FeatureCell[]).filter((c) => c.heading && c.body);
}

function organization() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: STUDIO_NAME,
    url: STUDIO_URL,
    email: copy.support.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: copy.support.email,
      availableLanguage: ["en"],
    },
  };
}

function softwareApplication() {
  const screenshots = featureCells()
    .filter((c) => typeof c.image === "string" && c.image.length > 0)
    .map((c) => ({
      "@type": "ImageObject",
      contentUrl: `${SITE_URL}${c.image}`,
      caption: c.imageAlt ?? c.heading,
    }));
  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: "Qeepl",
    alternateName: "Qeepl for Mac",
    url: HOME_URL,
    description: facts.oneLiner,
    disambiguatingDescription: facts.disambiguatingDescription,
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: facts.applicationSubCategory,
    operatingSystem: facts.os,
    processorRequirements: facts.processorRequirements,
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", url: HOME_URL },
    softwareVersion: release.version,
    ...(release.publishedAt ? { dateModified: release.publishedAt } : {}),
    downloadUrl: release.dmgUrl,
    installUrl: pageUrl(PAGES.download.path),
    releaseNotes: pageUrl(PAGES.changelog.path),
    license: pageUrl("/terms/"),
    image: OG_IMAGE.url,
    ...(screenshots.length ? { screenshot: screenshots } : {}),
    featureList: featureCells().map((c) => `${c.heading}: ${c.body}`),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    sameAs: ["https://github.com/halinskiy/qeepl-updates"],
  };
}

function faqPage() {
  return {
    "@type": "FAQPage",
    "@id": `${HOME_URL}#faq`,
    mainEntity: copy.faq.items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** The home page graph: the only page with WebSite, the app and the FAQ. */
export function homeGraph() {
  const modified = pageDate(PAGES.home);
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: HOME_URL,
        name: "Qeepl",
        alternateName: "Qeepl for Mac",
        inLanguage: "en",
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${HOME_URL}#webpage`,
        url: HOME_URL,
        name: copy.meta.title,
        description: copy.meta.description,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SOFTWARE_ID },
        primaryImageOfPage: OG_IMAGE.url,
        inLanguage: "en",
        ...(modified ? { dateModified: modified } : {}),
      },
      organization(),
      softwareApplication(),
      faqPage(),
    ],
  };
}

/** WebPage (or TechArticle for docs) plus its breadcrumb. */
export function pageGraph(
  key: Exclude<PageKey, "home">,
  o: { title: string; description: string; article?: boolean },
) {
  const page = PAGES[key];
  const url = pageUrl(page.path);
  const modified = pageDate(page);
  const main = o.article
    ? {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        headline: o.title,
        name: o.title,
        description: o.description,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SOFTWARE_ID },
        mainEntityOfPage: url,
        inLanguage: "en",
        author: ORG_REF,
        publisher: ORG_REF,
        ...(modified ? { dateModified: modified } : {}),
      }
    : {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: o.title,
        description: o.description,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SOFTWARE_ID },
        inLanguage: "en",
        ...(modified ? { dateModified: modified } : {}),
      };
  return {
    "@context": CONTEXT,
    "@graph": [
      main,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Qeepl", item: HOME_URL },
          { "@type": "ListItem", position: 2, name: page.name, item: url },
        ],
      },
    ],
  };
}
