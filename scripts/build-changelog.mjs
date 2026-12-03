#!/usr/bin/env node
// Build content/changelog.json for the /changelog/ page.
//
//   npm run changelog                      # ~/qeepl/docs/changelog.en.md
//   node scripts/build-changelog.mjs PATH  # another copy of the file
//
// The English changelog lives in the private Qeepl repository, which the
// GitHub Actions runner cannot read, so this script runs on a Mac that has
// it and the JSON it writes is committed. Release dates come from the
// public GitHub releases API (published_at), no token needed.
//
// What goes on the site from each item: its first sentence. The changelog
// promises that "each item starts with a short sentence about what changed
// for the person"; the rest of an item is how it was fixed, with
// measurements, Mac names and internals that do not belong on the site.
// A sentence whose clause after ":" or ";" tells how it used to break
// keeps only the part before it. Lines naming people, the maker's Macs,
// internal tools or test setups are dropped (BLOCKED below), long dashes
// become commas, and a release left without items is skipped. Newest
// first. `--verbose` prints what was left out.
//
// Fail-soft like sync-qeepl-version.mjs: without the source file or the
// network it warns and leaves the committed JSON as it is.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "content/changelog.json");
const ARGS = process.argv.slice(2);
const VERBOSE = ARGS.includes("--verbose");
const SOURCE = ARGS.find((a) => !a.startsWith("--")) || join(homedir(), "qeepl/docs/changelog.en.md");
const RELEASES_API = "https://api.github.com/repos/halinskiy/qeepl-updates/releases";

// Lines that name people, the maker's own Macs and profiles, other apps
// or test setups.
const BLOCKED = [
  /\bkostya\b/i,
  /\bdmitry\b/i,
  /[Ѐ-ӿ]/, // Cyrillic text
  /claude boss/i,
  /\bdessence\b/i,
  /\blogics?7\b/i,
  /\bmcplay\b/i,
  /\bhepler\b/i,
  /\bADE Office\b/,
  /\bthe game\b/i,
  /QEEPL_SUPPORT_DIR/,
  /test copy/i,
  /defaults write/,
  /com\.empq/,
  /\bPro\b/, // the maker's Macs
  /\bAir\b/,
];
// Stop words from AGENTS.md: such a line is dropped, not reworded.
const STOP_WORDS =
  /\b(seamless|powerful|robust|cutting-edge|supercharge|unlock|leverage|next-gen|redefine|revolutionary|magical|ai-powered|premium|enterprise-grade|best-in-class)\b/i;
// The canvas lost its browser, VS Code and file drops in 0.4.198.
const REMOVED_FEATURES = /\b(browser|vs ?code|drag(?:&| and )drop)\b/i;

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

function warn(msg) {
  console.warn(`build-changelog: ${msg}`);
}

/** Split "## 0.4.326" sections into { version, items[] }; nested
 *  bullets are details and are left out. */
function parse(md) {
  const releases = [];
  let current = null;
  let item = null;
  for (const raw of md.replace(/\r\n/g, "\n").split("\n")) {
    const head = raw.match(/^##\s+v?(\d+\.\d+\.\d+)\s*$/);
    if (head) {
      current = { version: head[1], items: [] };
      releases.push(current);
      item = null;
      continue;
    }
    if (!current) continue;
    if (/^#/.test(raw)) {
      item = null;
      continue;
    }
    const top = raw.match(/^[-*]\s+(.*)$/);
    if (top) {
      item = { text: top[1].trim() };
      current.items.push(item);
      continue;
    }
    if (/^\s+[-*]\s+/.test(raw)) {
      item = null; // a nested bullet: skip it and its continuation
      continue;
    }
    if (raw.trim() && item) item.text += ` ${raw.trim()}`;
    else if (!raw.trim()) item = null;
  }
  return releases;
}

const OPEN_QUOTES = new Set(['"', "“", "(", "["]);
const CLOSE_FOR = { '"': '"', "“": "”", "(": ")", "[": "]" };

/** Index just past the first sentence end that is not inside quotes,
 *  brackets or a code span. */
function firstSentenceEnd(text) {
  const stack = [];
  let inCode = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "`") {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const top = stack[stack.length - 1];
    if (top && ch === CLOSE_FOR[top]) {
      stack.pop();
      // A quote that ends a sentence ends ours too: ...ask it." The next
      const quoteEnd = !stack.length && /[.!?]/.test(text[i - 1] ?? "");
      if (quoteEnd && (i + 1 === text.length || /\s/.test(text[i + 1]))) return i + 1;
      continue;
    }
    if (OPEN_QUOTES.has(ch) && !(ch === '"' && top === '"')) {
      stack.push(ch);
      continue;
    }
    if (stack.length) continue;
    if (/[.!?]/.test(ch) && (i + 1 === text.length || /\s/.test(text[i + 1]))) return i + 1;
  }
  return text.length;
}

// Past tense after the colon = the story of the old behaviour.
const PAST = /\b(was|were|used to|did|had|showed|stayed|went|came|took|drew|rebuilt|kept|lay|looked|moved|asked|got|covered|counted|since)\b/;
// Quoted text is what the app shows, not the story: ignore it there.
const QUOTED = /"[^"]*"|\u201C[^\u201D]*\u201D/g;

/** "X works now: it used to break because Y" keeps "X works now".
 *  `force` cuts at the first ": " / "; " whatever follows. */
function mainClause(sentence, force = false) {
  const stack = [];
  let inCode = false;
  for (let i = 0; i < sentence.length - 1; i++) {
    const ch = sentence[i];
    if (ch === "`") inCode = !inCode;
    if (inCode) continue;
    const top = stack[stack.length - 1];
    if (top && ch === CLOSE_FOR[top]) {
      stack.pop();
      continue;
    }
    if (OPEN_QUOTES.has(ch) && !(ch === '"' && top === '"')) {
      stack.push(ch);
      continue;
    }
    if (stack.length) continue;
    if ((ch === ":" || ch === ";") && sentence[i + 1] === " " && i >= 20) {
      const tail = sentence.slice(i + 1).replace(QUOTED, "");
      return force || PAST.test(tail) ? `${sentence.slice(0, i)}.` : sentence;
    }
  }
  return sentence;
}

function clean(text) {
  return text
    .replace(new RegExp(`(\\d)\\s*[${EN}${EM}]\\s*(\\d)`, "g"), "$1-$2")
    .replace(new RegExp(`\\s*[${EM}${EN}]\\s*`, "g"), ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function finish(line) {
  return /[.!?"\u201D)]$/.test(line) ? line : `${line}.`;
}

function publishable(line) {
  return !BLOCKED.some((re) => re.test(line)) && !STOP_WORDS.test(line) && !REMOVED_FEATURES.test(line);
}

function toLine(itemText) {
  const sentence = clean(itemText.slice(0, firstSentenceEnd(itemText)));
  const line = finish(mainClause(sentence));
  if (publishable(line)) return line;
  // A blocked detail after the colon: the main clause alone may still do.
  const head = finish(mainClause(sentence, true));
  return head !== line && publishable(head) ? head : null;
}

async function releaseDates() {
  const dates = new Map();
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${RELEASES_API}?per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "qeepl-landing-changelog" },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    for (const r of batch) {
      if (r.draft || !r.published_at) continue;
      dates.set(String(r.tag_name).replace(/^v/, ""), r.published_at);
    }
    if (batch.length < 100) break;
  }
  return dates;
}

function semverDesc(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pb[i] - pa[i];
  return 0;
}

async function main() {
  if (!existsSync(SOURCE)) {
    warn(`${SOURCE} not found; content/changelog.json left as is`);
    return;
  }
  let dates;
  try {
    dates = await releaseDates();
  } catch (e) {
    warn(`${e.message}; content/changelog.json left as is`);
    return;
  }
  let dropped = 0;
  const releases = parse(readFileSync(SOURCE, "utf8"))
    .map(({ version, items }) => {
      const lines = [];
      for (const it of items) {
        const line = toLine(it.text);
        if (line && !lines.includes(line)) lines.push(line);
        else if (!line) {
          dropped++;
          if (VERBOSE) console.log(`  left out (${version}): ${it.text.slice(0, 140)}`);
        }
      }
      return { version, date: dates.get(version) ?? null, items: lines };
    })
    .filter((r) => r.items.length > 0)
    .sort((a, b) => semverDesc(a.version, b.version));

  const out = { releases };
  writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
  const undated = releases.filter((r) => !r.date).map((r) => r.version);
  console.log(
    `build-changelog: ${releases.length} releases, ${releases.reduce((n, r) => n + r.items.length, 0)} items, ${dropped} items left out` +
      (undated.length ? `; no GitHub date for ${undated.join(", ")}` : ""),
  );
}

main();
