/**
 * Honest "last modified" dates, read at build time.
 *
 * A page's date is the last commit that touched its source files, or the
 * date of the latest Qeepl release for pages that show the version
 * (whichever is newer). Server only: imports node:child_process.
 *
 * In a shallow clone every file looks as old as the last commit, so git
 * dates are skipped there and the page gets no date at all rather than a
 * wrong one (.github/workflows/deploy.yml checks out the full history).
 */

import { execFileSync } from "node:child_process";

import { release } from "@/lib/release";

let usable: boolean | null = null;
const cache = new Map<string, string | undefined>();

function git(args: string[]): string {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function gitUsable(): boolean {
  if (usable === null) {
    try {
      usable = git(["rev-parse", "--is-shallow-repository"]) === "false";
    } catch {
      usable = false;
    }
  }
  return usable;
}

/** ISO date of the last commit touching any of `paths`, or undefined. */
export function gitDate(paths: string[]): string | undefined {
  const key = paths.join("\n");
  if (cache.has(key)) return cache.get(key);
  let date: string | undefined;
  if (gitUsable()) {
    try {
      date = git(["log", "-1", "--format=%cI", "--", ...paths]) || undefined;
    } catch {
      date = undefined;
    }
  }
  cache.set(key, date);
  return date;
}

/** The newer of two ISO dates; undefined when both are missing. */
function newest(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return new Date(a).getTime() >= new Date(b).getTime() ? a : b;
}

export type DatedPage = {
  /** Files and folders whose last commit dates the page. */
  sources: string[];
  /** The page shows the latest version: the release date counts too. */
  showsRelease?: boolean;
};

export function pageDate(page: DatedPage): string | undefined {
  const fromGit = gitDate(page.sources);
  const fromRelease = page.showsRelease ? release.publishedAt ?? undefined : undefined;
  return newest(fromGit, fromRelease);
}
