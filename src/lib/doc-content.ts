/**
 * Content pages written as data: /download/, /changelog/,
 * /docs/quick-start/ and /docs/mcp/ live in content/pages/*.json.
 *
 * The same JSON renders twice: as the page (src/components/docs/DocBody)
 * and as Markdown for llms-full.txt (`docMarkdown` below), so the two never
 * drift. Facts that change with a release or live elsewhere come in as
 * {{placeholders}} (`docVars`): the version, the DMG, requirements, the
 * MCP commands. An unknown placeholder fails the build.
 *
 * Inline syntax inside strings: `code`, [text](href), **bold**. A link
 * starting with "/" is a page of this site.
 */

import changelogRaw from "@content/pages/changelog.json";
import downloadRaw from "@content/pages/download.json";
import mcpRaw from "@content/pages/mcp.json";
import quickStartRaw from "@content/pages/quick-start.json";

import { copy } from "@/content/copy";
import { facts } from "@/content/facts";
import { SITE_URL } from "@/lib/base-path";
import { formatDate, release, RELEASES_URL } from "@/lib/release";

export type DocBlock =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { code: string; lang?: string }
  /** Two-column facts table: [label, value] rows. */
  | { table: string[][] }
  /** A How it works screenshot, by its index in copy.howItWorks.steps. */
  | { figure: number }
  | { h3: string };

export type DocSection = { id: string; heading: string; blocks: DocBlock[] };

export type DocContent = {
  title: string;
  ogTitle: string;
  description: string;
  heading: string;
  sub: string;
  cta?: string;
  ctaSecondary?: string;
  ctaHint?: string;
  lead: string[];
  sections: DocSection[];
};

export const DOCS = {
  download: downloadRaw as DocContent,
  changelog: changelogRaw as DocContent,
  quickStart: quickStartRaw as DocContent,
  mcp: mcpRaw as DocContent,
};

export function docVars(): Record<string, string> {
  return {
    version: release.version,
    releaseDate: formatDate(release.publishedAt) ?? "recently",
    dmgUrl: release.dmgUrl,
    dmgName: release.dmgName,
    releasesUrl: RELEASES_URL,
    email: copy.support.email,
    os: facts.os,
    processor: facts.processor,
    language: facts.language,
    notSupported: facts.notSupported,
    signed: facts.signed,
    dataLocation: facts.dataLocation,
    mcpBinary: facts.mcp.binary,
    mcpClaude: facts.mcp.claude,
    mcpCodex: facts.mcp.codex,
    mcpNotRunning: facts.mcp.notRunning,
  };
}

/** Replace {{name}} with its value; an unknown name is a build error. */
export function fill(text: string, vars: Record<string, string> = docVars()): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`doc-content: unknown placeholder {{${name}}}`);
    return vars[name];
  });
}

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "link"; text: string; href: string };

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Split a filled string into text, `code`, [links](href) and **bold**. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: "text", text: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: "code", text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: "link", text: m[2], href: m[3] });
    else out.push({ kind: "bold", text: m[4] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

/** Site links become absolute, for text read outside the site. */
function absoluteLinks(md: string): string {
  return md.replace(/\]\(\//g, `](${SITE_URL}/`);
}

function blockMarkdown(block: DocBlock, vars: Record<string, string>, level: number): string {
  if ("p" in block) return fill(block.p, vars);
  if ("ul" in block) return block.ul.map((li) => `- ${fill(li, vars)}`).join("\n");
  if ("ol" in block) return block.ol.map((li, i) => `${i + 1}. ${fill(li, vars)}`).join("\n");
  if ("code" in block) return `\`\`\`${block.lang ?? ""}\n${fill(block.code, vars)}\n\`\`\``;
  if ("table" in block) return block.table.map(([k, v]) => `- ${fill(k, vars)}: ${fill(v, vars)}`).join("\n");
  if ("h3" in block) return `${"#".repeat(level + 2)} ${fill(block.h3, vars)}`;
  return ""; // figures are pictures of the app; the text says the same
}

/** One content page as Markdown, headings starting at `level`. */
export function docMarkdown(doc: DocContent, level = 2): string {
  const vars = docVars();
  const h = "#".repeat(level);
  const parts: string[] = [`${h} ${doc.heading}`, ...doc.lead.map((p) => fill(p, vars))];
  for (const section of doc.sections) {
    parts.push(`${h}# ${section.heading}`);
    for (const block of section.blocks) {
      const md = blockMarkdown(block, vars, level);
      if (md) parts.push(md);
    }
  }
  return absoluteLinks(parts.join("\n\n"));
}
