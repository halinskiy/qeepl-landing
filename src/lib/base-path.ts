/**
 * The site is served from https://halinskiy.github.io/qeepl-landing/ until
 * it gets its own domain, so every root-relative URL needs the
 * "/qeepl-landing" prefix. Next.js adds it to <Link> and to its own
 * assets; plain <a href>, <img src>, metadata icons and the manifest go
 * through `withBase()` here.
 *
 * The prefix comes from next.config.ts (NEXT_PUBLIC_BASE_PATH). On a custom
 * domain set it to an empty string there and nothing else changes.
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
export const SITE_ORIGIN = "https://halinskiy.github.io";
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;
