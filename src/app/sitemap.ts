import type { MetadataRoute } from "next";

import { pageUrl } from "@/lib/page-meta";
import { pageDate } from "@/lib/page-dates";
import { PAGES, PAGE_ORDER } from "@/lib/site-pages";

/**
 * XML sitemap of the public pages (src/lib/site-pages.ts). /install/ is
 * left out on purpose: it starts a download and carries `noindex`.
 *
 * lastModified is honest: the last commit that touched the page's source,
 * or the latest release for pages that show the version. A page without
 * a known date gets no lastmod rather than the build time.
 * `dynamic = force-static` is required for `output: "export"`.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGE_ORDER.map((key) => {
    const page = PAGES[key];
    const lastModified = pageDate(page);
    return {
      url: pageUrl(page.path),
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    };
  });
}
