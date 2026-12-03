"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { copy } from "@/content/copy";
import { trackEvent } from "@/lib/track";
import { parseWhatsNew, type WhatsNewGroup } from "@/lib/release-notes";

const DATA_SOURCE = "src/components/install/InstallClient.tsx";

const RELEASES_API =
  "https://api.github.com/repos/halinskiy/qeepl-updates/releases/latest";
const RELEASES_PAGE = "https://github.com/halinskiy/qeepl-updates/releases";

// Hardcoded fallback to the current release's notarized DMG. Used when
// the GitHub API call fails (rate-limit, CORS, offline) so the visitor
// still gets a real binary, not a 'see the releases page' HTML hop.
// scripts/sync-qeepl-version.mjs refreshes these at every build; the
// runtime resolver upgrades to the live `/releases/latest` asset when it
// succeeds.
const FALLBACK_URL =
  "https://github.com/halinskiy/qeepl-updates/releases/download/v0.4.340/Qeepl-0.4.340.dmg";
const FALLBACK_NAME = "Qeepl-0.4.340.dmg";

const VERSION = "0.4.340";

// Fallback "What is new" notes, shown ONLY when the GitHub release API is
// unreachable. Raw Keep-a-Changelog body, parsed by the SAME parser as the
// live notes. Empty while releases carry no notes: the section then stays
// hidden instead of showing a bare version line.
const FALLBACK_NOTES_RAW =
  "";

// The release ships Qeepl-<version>.dmg for people and a .zip plus .delta
// files for in-app updates. Prefer the DMG (mount, drag to Applications);
// fall back to the zip only if a release has no DMG.
const DMG_RE = /^Qeepl[-.\w]*\.dmg$/i;
const ZIP_RE = /^Qeepl[-.\w]*\.zip$/i;

export function InstallClient() {
  const [resolvedUrl, setResolvedUrl] = useState<string>(FALLBACK_URL);
  const [resolvedName, setResolvedName] = useState<string>(FALLBACK_NAME);
  // Version label + "What is new" notes. Seeded from the build-time
  // fallback for the static render, then replaced with the live release
  // (tag + notes) once the GitHub API call resolves.
  const [version, setVersion] = useState<string>(VERSION);
  const [notes, setNotes] = useState<WhatsNewGroup[]>(() =>
    parseWhatsNew(FALLBACK_NOTES_RAW),
  );
  const triggeredRef = useRef(false);

  // Resolve the actual asset URL via the GitHub API, then trigger the
  // download. If the API call fails (rate-limit, CORS, offline) or
  // returns no matching asset, fall back to the hardcoded FALLBACK_URL
  // (the current notarised DMG). Either way the trigger fires -- the
  // user never lands on an idle page.
  //
  // Trigger uses window.location.assign so cross-origin Content-
  // Disposition: attachment responses (which GitHub release assets
  // return) download in place without a popup-blocker hit. The earlier
  // anchor.click() + download attribute path was ignored for cross-
  // origin URLs and unreliable; the previous window.open fallback got
  // killed by popup blockers entirely.
  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    async function start() {
      let downloadUrl = FALLBACK_URL;
      let downloadName = FALLBACK_NAME;

      try {
        const res = await fetch(RELEASES_API);
        if (res.ok) {
          const release = (await res.json()) as {
            tag_name?: string;
            body?: string;
            assets?: Array<{ name: string; browser_download_url: string }>;
          };
          // Pull the version label + "what is new" notes from the SAME
          // response, so the install page always reflects the live release
          // with no hand-editing. Both fall back to the build-time snapshot
          // if the field is missing or unparseable.
          const tag = String(release.tag_name ?? "").replace(/^v/, "").trim();
          if (tag) setVersion(tag);
          const liveNotes = parseWhatsNew(String(release.body ?? ""));
          if (liveNotes.length) setNotes(liveNotes);
          // Prefer .dmg over .zip when both exist (cleaner UX for the
          // user). Fall back to .zip if the release only ships zip.
          const dmg = release.assets?.find((a) => DMG_RE.test(a.name));
          const zip = release.assets?.find((a) => ZIP_RE.test(a.name));
          const match = dmg ?? zip;
          if (match) {
            downloadUrl = match.browser_download_url;
            downloadName = match.name;
          }
        }
      } catch {
        // API blocked / rate-limited / offline. downloadUrl already
        // holds the hardcoded FALLBACK_URL, so the trigger below fires
        // against a real binary either way.
      }

      setResolvedUrl(downloadUrl);
      setResolvedName(downloadName);

      // Trigger via hidden iframe. Cross-origin URLs from GitHub
      // release assets return `Content-Disposition: attachment` so the
      // browser downloads the file and the iframe gets nothing to
      // render -- user stays on /install/, no popup blocker, no
      // navigation flash. The anchor-click + download-attribute trick
      // gets ignored cross-origin by Chrome 83+, and window.open hits
      // popup blockers. This is the path Sparkle uses for the same
      // reason.
      try {
        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        iframe.src = downloadUrl;
        document.body.appendChild(iframe);
        window.setTimeout(() => iframe.remove(), 30_000);
        trackEvent("install_auto_download_started", {
          source: "install_page",
          asset: downloadName,
        });
      } catch {
        /* user can still use the manual link below */
      }
    }

    start();
  }, []);

  // Step copy diverges by file type: DMG mounts a Finder window with
  // an Applications shortcut; ZIP expands an .app you drag yourself.
  const isDmg = /\.dmg$/i.test(resolvedName);

  return (
    <main
      data-component="InstallPage"
      data-source={DATA_SOURCE}
      data-tokens="color-bg,color-text,color-text-muted,color-accent,font-serif,font-sans,radius-window"
      className="install-page"
    >
      <div className="page-container py-16 md:py-24">
        <div className="install-page__inner mx-auto max-w-[1080px]">
            <h1 className="install-page__heading">Thanks for downloading.</h1>

          <p className="install-page__sub">
            Your download will begin automatically. If it did not start.
          </p>
          <a
            href={resolvedUrl}
            download={resolvedName}
            className="install-page__manual-link install-page__manual-link--standalone"
            data-track-event="install_manual_download_click"
          >
            Download Qeepl manually
          </a>

          <ol className="install-steps" aria-label="Install steps">
            <li className="install-step-card">
              <div className="install-step-card__badge" aria-hidden>
                1
              </div>
              <p className="install-step-card__label">
                {isDmg ? (
                  <>
                    Open <em>{resolvedName}</em> from your <em>Downloads</em> folder.
                  </>
                ) : (
                  <>
                    Open <em>{resolvedName}</em> from your <em>Downloads</em> folder.
                  </>
                )}
              </p>
            </li>
            <StepArrow />
            <li className="install-step-card">
              <div className="install-step-card__badge" aria-hidden>
                2
              </div>
              <p className="install-step-card__label">
                {isDmg ? (
                  <>
                    Drag <em>Qeepl</em> into the <em>Applications</em> folder in the window that opens.
                  </>
                ) : (
                  <>
                    Drag the <em>Qeepl</em> icon into your <em>Applications</em> folder.
                  </>
                )}
              </p>
            </li>
            <StepArrow />
            <li className="install-step-card">
              <div className="install-step-card__badge" aria-hidden>
                3
              </div>
              <p className="install-step-card__label">
                Open Qeepl from your <em>Applications</em> folder.
              </p>
            </li>
          </ol>

          <p className="install-page__help">
            Stuck? Write to{" "}
            <a
              href={`mailto:${copy.support.email}`}
              className="install-page__manual-link"
              data-track-event="install_help_click"
            >
              {copy.support.email}
            </a>
          </p>

          {notes.length > 0 && (
            <section
              className="install-whatsnew"
              aria-label={`What is new in Qeepl ${version}`}
              data-component="InstallWhatsNew"
              data-source={DATA_SOURCE}
            >
              <h2 className="install-whatsnew__heading">What is new in {version}</h2>
              <ul className="install-whatsnew__list">
                {notes.map((group, gi) => (
                  <li
                    key={group.label ?? `group-${gi}`}
                    className="install-whatsnew__item"
                  >
                    {group.label && (
                      <span className="install-whatsnew__title">{group.label}</span>
                    )}
                    {group.items.map((item, ii) => (
                      <span
                        key={`${gi}-${ii}`}
                        className="install-whatsnew__body"
                      >
                        {item}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="install-page__footer-actions">
            <a
              href={RELEASES_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="install-page__ghost-cta cta-pill cta-pill--ghost inline-flex h-14 w-full md:w-auto md:min-w-[260px] items-center justify-center rounded-[var(--radius-pill)] px-7 md:px-9 text-[17px] font-medium"
              data-track-event="install_releases_click"
            >
              All releases
            </a>
          </div>

          {/* Back stays pinned to the bottom of the viewport while the
              user scrolls the release notes, then docks at its natural
              spot at the very end of the column and goes no further. */}
          <Link
            href="/"
            className="install-page__back-sticky cta-pill cta-pill--primary inline-flex h-14 w-full md:w-auto md:min-w-[260px] items-center justify-center rounded-[var(--radius-pill)] px-7 md:px-9 text-[17px] font-medium"
            data-track-event="install_back_home_click"
          >
            Back
          </Link>
        </div>
      </div>
    </main>
  );
}

/* Chevron between step cards. Sits as a non-list item in the ol; the
 * StepArrow is aria-hidden so screen readers skip straight from step
 * 1 to step 2 without "arrow" filler. On mobile the arrow rotates 90deg
 * so it points downward between stacked cards. */
function StepArrow() {
  return (
    <span aria-hidden="true" className="install-step-arrow">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  );
}

