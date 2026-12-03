/**
 * Every indexable page in one list: its path, its short name (breadcrumb,
 * llms.txt), the one-line note for llms.txt and what dates it.
 * sitemap.ts, structured-data.ts and llms.ts all read this list, so a new
 * page is added here once. /install/ is not listed: it is noindex.
 */

import type { DatedPage } from "@/lib/page-dates";

export type SitePage = DatedPage & {
  path: string;
  /** Short name: breadcrumb item and llms.txt link text. */
  name: string;
  /** One line for the llms.txt page list. */
  note: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
};

export const PAGES = {
  home: {
    path: "/",
    name: "Home",
    note: "what Qeepl is, how it works, features, FAQ",
    sources: ["src/app/page.tsx", "content/copy.json", "src/components/sections"],
    showsRelease: true,
    changeFrequency: "weekly",
    priority: 1.0,
  },
  download: {
    path: "/download/",
    name: "Download",
    note: "requirements, the signed DMG, how to install and how updates work",
    sources: ["src/app/download/page.tsx", "content/pages/download.json", "src/components/docs"],
    showsRelease: true,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  changelog: {
    path: "/changelog/",
    name: "Changelog",
    note: "every release with English notes, its date and what changed, newest first",
    sources: [
      "src/app/changelog/page.tsx",
      "content/pages/changelog.json",
      "content/changelog.json",
      "src/components/docs",
    ],
    showsRelease: true,
    changeFrequency: "weekly",
    priority: 0.7,
  },
  quickStart: {
    path: "/docs/quick-start/",
    name: "Quick start",
    note: "first terminal, agents, task notes, zooming out and Settings",
    sources: ["src/app/docs/quick-start/page.tsx", "content/pages/quick-start.json", "src/components/docs"],
    changeFrequency: "monthly",
    priority: 0.7,
  },
  mcp: {
    path: "/docs/mcp/",
    name: "MCP server",
    note: "connect Claude Code, Codex or another agent to Qeepl over MCP, the tools and qeeplctl",
    sources: ["src/app/docs/mcp/page.tsx", "content/pages/mcp.json", "content/facts.json", "src/components/docs"],
    changeFrequency: "monthly",
    priority: 0.7,
  },
  privacy: {
    path: "/privacy-policy/",
    name: "Privacy Policy",
    note: "what the app and the site send, and what stays on the Mac",
    sources: ["src/app/privacy-policy/page.tsx"],
    changeFrequency: "yearly",
    priority: 0.4,
  },
  terms: {
    path: "/terms/",
    name: "Terms",
    note: "plain-language terms of use",
    sources: ["src/app/terms/page.tsx"],
    changeFrequency: "yearly",
    priority: 0.4,
  },
} satisfies Record<string, SitePage>;

export type PageKey = keyof typeof PAGES;

/** Pages in the order the sitemap and llms.txt list them. */
export const PAGE_ORDER: PageKey[] = [
  "home",
  "download",
  "quickStart",
  "mcp",
  "changelog",
  "privacy",
  "terms",
];
