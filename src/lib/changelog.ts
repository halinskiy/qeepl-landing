/**
 * Release notes for /changelog/ and llms-full.txt, from
 * content/changelog.json (scripts/build-changelog.mjs).
 */

import raw from "@content/changelog.json";

import { formatDate, isoDay } from "@/lib/release";

export type ChangelogRelease = { version: string; date: string | null; items: string[] };

const releases: ChangelogRelease[] = (raw as { releases: ChangelogRelease[] }).releases;

export type ShownRelease = ChangelogRelease & {
  anchor: string;
  /** "2 December 2026", or null. */
  date: string | null;
  /** "2026-12-02", or null. */
  isoDay: string | null;
};

export type ChangelogMonth = { key: string; label: string; releases: ShownRelease[] };

function monthOf(iso: string | null): { key: string; label: string } {
  if (!iso) return { key: "undated", label: "Earlier" };
  const d = new Date(iso);
  return {
    key: d.toISOString().slice(0, 7),
    label: d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
  };
}

/** Releases grouped by month, newest first (the JSON is already sorted). */
export function changelogMonths(): ChangelogMonth[] {
  const months: ChangelogMonth[] = [];
  for (const r of releases) {
    const { key, label } = monthOf(r.date);
    let month = months[months.length - 1];
    if (!month || month.key !== key) {
      month = { key, label, releases: [] };
      months.push(month);
    }
    month.releases.push({
      ...r,
      anchor: `v${r.version.replace(/\./g, "-")}`,
      date: formatDate(r.date),
      isoDay: isoDay(r.date),
    });
  }
  return months;
}

/** The changelog as Markdown, headings starting at `level`. */
export function changelogMarkdown(level = 3): string {
  const h = "#".repeat(level);
  return releases
    .map((r) => {
      const date = formatDate(r.date);
      const head = `${h} ${r.version}${date ? ` (${date})` : ""}`;
      return [head, ...r.items.map((item) => `- ${item}`)].join("\n");
    })
    .join("\n\n");
}
