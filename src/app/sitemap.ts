import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/base-path";

/**
 * XML sitemap of the public pages. /install/ is left out on purpose: it
 * starts a download and carries `noindex`.
 * `dynamic = force-static` is required for `output: "export"`.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/privacy-policy/`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terms/`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
