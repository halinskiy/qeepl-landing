import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/base-path";

/**
 * robots.txt: everything is open, here is the sitemap.
 * `dynamic = force-static` is required for `output: "export"`.
 */
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
