import type { MetadataRoute } from "next";

import { withBase } from "@/lib/base-path";

/**
 * Web App Manifest. Next.js emits it at `/manifest.webmanifest`;
 * `dynamic = force-static` is required for `output: "export"`.
 */
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qeepl. Every agent in sight",
    short_name: "Qeepl",
    description:
      "An endless canvas on your Mac for terminals and notes. Run Claude Code and Codex side by side and see which one needs you.",
    start_url: withBase("/"),
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    orientation: "portrait",
    icons: [
      { src: withBase("/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: withBase("/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: withBase("/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: withBase("/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["productivity", "developer", "utilities"],
  };
}
