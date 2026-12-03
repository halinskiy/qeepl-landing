/**
 * Typed wrapper around content/copy.json.
 *
 * Every component imports `copy` from here, never from `copy.json`
 * directly, so any narrowing of the inferred JSON types lives in one
 * place. The source of truth for the words stays in `content/copy.json`.
 */

import raw from "@content/copy.json";

export type Copy = typeof raw;

export const copy: Copy = raw;
