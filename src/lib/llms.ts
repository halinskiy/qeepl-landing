/**
 * llms.txt and llms-full.txt (llmstxt.org): plain text for assistants
 * and agents that read the site directly. Built from the same sources as
 * the pages (content/copy.json, content/facts.json, content/release.json,
 * content/pages/*.json, content/changelog.json and the page registry), so
 * a fact changes in one place.
 */

import { copy } from "@/content/copy";
import { facts } from "@/content/facts";
import { SITE_URL } from "@/lib/base-path";
import { changelogMarkdown } from "@/lib/changelog";
import { DOCS, docMarkdown, fill } from "@/lib/doc-content";
import { pageUrl } from "@/lib/page-meta";
import { isoDay, LATEST_RELEASE_URL, release, RELEASES_URL } from "@/lib/release";
import { PAGES, PAGE_ORDER } from "@/lib/site-pages";
import { STUDIO_NAME, STUDIO_URL } from "@/lib/site";

type Cell = { heading: string; body: string };

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function header(): string {
  return [`# Qeepl`, `> ${facts.summary}`, `Base URL: ${SITE_URL}/`].join("\n\n");
}

function keyFacts(): string {
  const released = isoDay(release.publishedAt);
  return [
    "### Key facts",
    list([
      `Platform: ${facts.os} on an Apple Silicon Mac (M1 and newer). ${facts.notSupported} are not supported.`,
      `Price: ${facts.price}`,
      `Interface language: ${facts.language}.`,
      `Latest version: ${release.version}${released ? `, released ${released}` : ""}.`,
      `Download: a DMG from GitHub Releases (github.com/halinskiy/qeepl-updates). ${facts.signed}`,
      `Updates: ${facts.updates}`,
      `Maker: ${STUDIO_NAME} (${STUDIO_URL}). Support: ${copy.support.email}.`,
    ]),
  ].join("\n");
}

/** Codex config in one line: the table, then its keys. */
function codexLine(): string {
  const [table, ...keys] = facts.mcp.codex.split("\n");
  return `Codex: in \`~/.codex/config.toml\`, \`${table}\` with ${keys.map((k) => `\`${k}\``).join(" and ")}`;
}

function aboutSections(): string {
  const cells = (copy.features.cells as Cell[]).filter((c) => c.heading && c.body);
  return [
    "### What is on the canvas",
    list(facts.canvas),
    "### Features",
    list(cells.map((c) => `${sentence(c.heading)} ${sentence(c.body)}`)),
    "### More details",
    list(facts.moreFeatures),
    "### Connect an agent over MCP",
    list([
      `Claude Code: \`${facts.mcp.claude}\``,
      codexLine(),
      facts.mcp.notRunning,
      `Tools, qeeplctl and more: ${pageUrl(PAGES.mcp.path)}`,
    ]),
    "### Privacy",
    list(facts.privacy),
    "### Who it is not for",
    list(
      copy.fit.no.items.map(
        (i) => `People who ${lowerFirst(sentence(i)).replace(/\byour\b/g, "their")}`,
      ),
    ),
  ].join("\n\n");
}

function linkSections(): string {
  return [
    "## Pages",
    list(PAGE_ORDER.map((key) => `[${PAGES[key].name}](${pageUrl(PAGES[key].path)}): ${PAGES[key].note}`)),
    "## Downloads and releases",
    list([
      `[Latest release on GitHub](${LATEST_RELEASE_URL}): DMG and release notes`,
      `[${release.dmgName}](${release.dmgUrl}): the DMG of version ${release.version}`,
      `[All releases](${RELEASES_URL})`,
    ]),
    "## FAQ",
    list(copy.faq.items.map(({ q, a }) => `[${q}](${SITE_URL}/#faq): ${a}`)),
  ].join("\n\n");
}

export function buildLlmsTxt(): string {
  return [
    header(),
    keyFacts(),
    aboutSections(),
    linkSections(),
    "## Optional",
    list([`[llms-full.txt](${SITE_URL}/llms-full.txt): the text of every page in one file`]),
  ].join("\n\n") + "\n";
}

/** The home page as Markdown, section by section. */
function homeMarkdown(): string {
  const { hero, howItWorks, yoursPrivacy, fit, worksWith, faq } = copy;
  return [
    `## Home: ${hero.headline}`,
    sentence(hero.subhead),
    `### ${howItWorks.heading}`,
    list(howItWorks.steps.map((s) => `${sentence(s.heading)} ${sentence(s.body)}`)),
    `### ${yoursPrivacy.heading}`,
    list(yoursPrivacy.cards.map((c) => `${sentence(c.heading)} ${sentence(c.body)}`)),
    `### ${fit.heading}`,
    `${fit.yes.heading}\n${list(fit.yes.items)}`,
    `${fit.no.heading}\n${list(fit.no.items)}`,
    `### ${worksWith.heading}`,
    list(worksWith.clusters.map((c) => `${c.label}: ${c.apps.join(", ")}`)),
    sentence(worksWith.footnote),
    `### ${copy.features.heading}`,
    list((copy.features.cells as Cell[]).map((c) => `${sentence(c.heading)} ${sentence(c.body)}`)),
    `### ${faq.heading}`,
    faq.items.map(({ q, a }) => `#### ${q}\n\n${a}`).join("\n\n"),
  ].join("\n\n");
}

export function buildLlmsFullTxt(): string {
  const changelog = DOCS.changelog;
  return [
    header(),
    keyFacts(),
    aboutSections(),
    homeMarkdown(),
    docMarkdown(DOCS.download),
    docMarkdown(DOCS.quickStart),
    docMarkdown(DOCS.mcp),
    [`## ${changelog.heading}`, ...changelog.lead.map((p) => fill(p)), changelogMarkdown(3)].join("\n\n"),
    linkSections(),
    "## Legal",
    list([
      `[Privacy Policy](${pageUrl(PAGES.privacy.path)}): ${PAGES.privacy.note}`,
      `[Terms](${pageUrl(PAGES.terms.path)}): ${PAGES.terms.note}`,
    ]),
  ].join("\n\n")
    .replace(/\]\(\//g, `](${SITE_URL}/`) + "\n";
}
