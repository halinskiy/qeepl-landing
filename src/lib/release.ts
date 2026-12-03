/**
 * The latest Qeepl release: version, date and DMG.
 *
 * content/release.json is written by scripts/sync-qeepl-version.mjs before
 * every build (GitHub releases API of halinskiy/qeepl-updates) and
 * committed as the offline fallback. JSON-LD, the sitemap, /download/,
 * /changelog/ and llms.txt read it from here, so the version is typed in
 * no other place.
 */

import raw from "@content/release.json";

export type Release = {
  version: string;
  /** ISO 8601 time GitHub published the release, or null if unknown. */
  publishedAt: string | null;
  dmgUrl: string;
  dmgName: string;
};

export const release: Release = raw;

export const RELEASES_URL = "https://github.com/halinskiy/qeepl-updates/releases";
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`;

/** "3 December 2026" for an ISO date, in UTC so the build machine's zone
 *  never shifts the day. */
export function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "2026-12-03" for an ISO date (UTC). */
export function isoDay(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}
