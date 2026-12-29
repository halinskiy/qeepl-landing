/**
 * The site is served from https://qeepl.app (since 29.12.2026), so the base
 * path is empty. It was "/qeepl-landing" on halinskiy.github.io; keep plain
 * <a href>, <img src>, metadata icons and the manifest going through
 * `withBase()` so a prefix can come back in one place.
 *
 * The prefix comes from next.config.ts (NEXT_PUBLIC_BASE_PATH).
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative path ("/install/", "/logos/git.svg").
 *  In-page anchors, protocol-relative and absolute URLs pass through. */
export function withBase(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return `${BASE_PATH}${path}`;
}

/** Public site origin + base path, for canonical URLs, Open Graph and
 *  JSON-LD. */
export const SITE_ORIGIN = "https://qeepl.app";
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;
