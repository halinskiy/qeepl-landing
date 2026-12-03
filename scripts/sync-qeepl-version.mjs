#!/usr/bin/env node
// Sync the Qeepl release facts to the latest published release, so they
// never have to be edited by hand again.
//
//   content/release.json
//     version, publishedAt, dmgUrl, dmgName of the latest release. Read by
//     the JSON-LD, the sitemap, /download/, /changelog/ and llms.txt. The
//     committed file is the offline fallback.
//
// The install page's download CTA already resolves the latest DMG at
// runtime via the GitHub API, so the actual download is always current.
// These four constants are the static layer the resolver can't reach:
//
//   src/components/install/InstallClient.tsx
//     FALLBACK_URL       offline / rate-limit / CORS safety-net DMG
//     FALLBACK_NAME      download filename for that fallback
//     VERSION            visible "What is new in <version>" label
//     FALLBACK_NOTES_RAW "what is new" notes, shown when the live API is down
//
// The install page also fetches the release at RUNTIME and shows the live
// version + notes; these constants are only the fail-soft snapshot, which
// this script keeps fresh so even the offline path is recent.
//
// Run with no args to resolve the LATEST qeepl-updates release, or
// `--version=0.4.336` to pin a specific one. Idempotent: a no-op when the
// constants already match. FAIL-SOFT BY DESIGN: any network/API/parse
// failure logs a warning, leaves the committed constants untouched, and
// exits 0 — so it is safe as a `prebuild` hook and can never break a
// deploy. The committed values are always a recent, valid fallback.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_API = "https://api.github.com/repos/halinskiy/qeepl-updates";
const RELEASES_API = `${REPO_API}/releases/latest`;
const DMG_RE = /^Qeepl[-.\w]*\.dmg$/i;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;

const INSTALL = join(ROOT, "src/components/install/InstallClient.tsx");
const RELEASE_JSON = join(ROOT, "content/release.json");

function warn(msg) {
  console.warn(`sync-qeepl-version: ${msg}`);
}

async function fetchRelease(url) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "qeepl-landing-sync",
    },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

async function resolveTarget() {
  const pin = process.argv.slice(2).find((a) => a.startsWith("--version="));
  if (pin) {
    const v = pin.slice("--version=".length).trim();
    if (!SEMVER_RE.test(v)) throw new Error(`bad --version "${v}"`);
    // The release date comes from the tag's release when GitHub answers;
    // without it the committed date is kept for the same version.
    let publishedAt = null;
    try {
      publishedAt = (await fetchRelease(`${REPO_API}/releases/tags/v${v}`)).published_at ?? null;
    } catch (e) {
      warn(`no release date for v${v} (${e.message})`);
    }
    return {
      version: v,
      url: `https://github.com/halinskiy/qeepl-updates/releases/download/v${v}/Qeepl-${v}.dmg`,
      name: `Qeepl-${v}.dmg`,
      publishedAt,
      // A pinned version is constructed without reading the release body,
      // so there are no notes to snapshot; leave the committed fallback.
      notes: null,
    };
  }
  const rel = await fetchRelease(RELEASES_API);
  const version = String(rel.tag_name || "").replace(/^v/, "").trim();
  if (!SEMVER_RE.test(version)) throw new Error(`unexpected tag "${rel.tag_name}"`);
  const asset = (rel.assets || []).find((a) => DMG_RE.test(a.name));
  if (!asset) throw new Error(`no Qeepl DMG asset on ${rel.tag_name}`);
  return {
    version,
    url: asset.browser_download_url,
    name: asset.name,
    publishedAt: rel.published_at ?? null,
    notes: cleanBody(rel.body),
  };
}

// content/release.json: the release facts the static pages read. Written
// only when a value changed, so an unchanged release leaves git clean.
function writeReleaseJson({ version, url, name, publishedAt }, changed) {
  let before = null;
  if (existsSync(RELEASE_JSON)) {
    try {
      before = JSON.parse(readFileSync(RELEASE_JSON, "utf8"));
    } catch {
      before = null;
    }
  }
  const keepDate = before && before.version === version ? before.publishedAt : null;
  const next = {
    version,
    publishedAt: publishedAt ?? keepDate ?? null,
    dmgUrl: url,
    dmgName: name,
  };
  const text = `${JSON.stringify(next, null, 2)}\n`;
  if (!before || JSON.stringify(before) !== JSON.stringify(next)) {
    writeFileSync(RELEASE_JSON, text);
    changed.push("content/release.json");
  }
}

// Normalise the release body before it is snapshotted into the install
// page's FALLBACK_NOTES_RAW: drop the "## [x] - date" release-title line
// (the version is shown separately) and convert typographic dashes to
// ASCII, so the committed fallback stays clean even though it is machine
// generated. The runtime parser does the same normalisation on live notes.
function cleanBody(body) {
  // A body without a single bullet (e.g. just "Qeepl 0.4.336") is not
  // release notes: snapshot an empty string so the section stays hidden.
  if (!body || !/^\s*[-*+]\s+/m.test(String(body))) return "";
  const cleaned = String(body)
    .replace(/\r\n/g, "\n")
    .replace(/^[ \t]*#{1,2}[ \t]+\[.*$/m, "")
    .replace(new RegExp("\\s*[" + String.fromCharCode(0x2014, 0x2013) + "]\\s*", "g"), ", ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cleaned || null;
}

// Replace exactly one occurrence captured by `re` (which must expose the
// text around the value as $1 ... $2). Returns the new string; records the
// label when the value actually changed.
function patch(src, re, value, label, changed) {
  if (!re.test(src)) {
    warn(`pattern not found: ${label} (file layout changed?)`);
    return src;
  }
  const next = src.replace(re, `$1${value}$2`);
  if (next !== src) changed.push(label);
  return next;
}

async function main() {
  let target;
  try {
    target = await resolveTarget();
  } catch (e) {
    warn(`${e.message}; leaving constants unchanged`);
    return; // exit 0 — never break a build
  }
  const { version, url, name, notes } = target;
  const changed = [];

  writeReleaseJson(target, changed);

  const installBefore = readFileSync(INSTALL, "utf8");
  let install = installBefore;
  install = patch(install, /(const FALLBACK_URL =\s*\n\s*")[^"]*(";)/, url, "FALLBACK_URL", changed);
  install = patch(install, /(const FALLBACK_NAME = ")[^"]*(";)/, name, "FALLBACK_NAME", changed);
  install = patch(install, /(const VERSION = ")[^"]*(";)/, version, "VERSION", changed);
  // Snapshot the live release notes into FALLBACK_NOTES_RAW. The value is a
  // JSON-escaped string literal (newlines as \n), so it stays one logical
  // line and is matched even when it contains escaped quotes. A function
  // replacer is used so any `$` in the notes is inserted literally.
  if (notes !== null) {
    const inner = JSON.stringify(notes).slice(1, -1);
    const notesRe = /(const FALLBACK_NOTES_RAW =\s*\n\s*")(?:[^"\\]|\\.)*(";)/;
    if (notesRe.test(install)) {
      const before = install;
      install = install.replace(notesRe, (_m, p1, p2) => p1 + inner + p2);
      if (install !== before) changed.push("FALLBACK_NOTES_RAW");
    } else {
      warn("pattern not found: FALLBACK_NOTES_RAW (file layout changed?)");
    }
  }
  if (install !== installBefore) writeFileSync(INSTALL, install);

  if (changed.length) console.log(`sync-qeepl-version: set ${version} (${changed.join(", ")})`);
  else console.log(`sync-qeepl-version: already ${version}, nothing to do`);
}

main();
