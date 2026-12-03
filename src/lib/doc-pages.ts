/**
 * Metadata and JSON-LD for the content pages (content/pages/*.json), so
 * each page file stays a few lines. Titles that already name Qeepl are
 * used as they are; the others get the " | Qeepl" template.
 */

import type { Metadata } from "next";

import { DOCS, fill, type DocContent } from "@/lib/doc-content";
import { pageMeta } from "@/lib/page-meta";
import { PAGES } from "@/lib/site-pages";
import { pageGraph } from "@/lib/structured-data";

export type DocKey = keyof typeof DOCS;

/** Docs pages are articles (TechArticle); the others are plain pages. */
const ARTICLES: DocKey[] = ["quickStart", "mcp"];

function namesQeepl(doc: DocContent): boolean {
  return /\bQeepl\b/.test(doc.title);
}

/** The full document title as the browser shows it. */
export function docTitle(key: DocKey): string {
  const doc = DOCS[key];
  return namesQeepl(doc) ? doc.title : `${doc.title} | Qeepl`;
}

export function docMetadata(key: DocKey): Metadata {
  const doc = DOCS[key];
  return pageMeta({
    path: PAGES[key].path,
    title: namesQeepl(doc) ? { absolute: doc.title } : doc.title,
    description: fill(doc.description),
    ogTitle: doc.ogTitle,
  });
}

export function docGraph(key: DocKey) {
  return pageGraph(key, {
    title: docTitle(key),
    description: fill(DOCS[key].description),
    article: ARTICLES.includes(key),
  });
}
