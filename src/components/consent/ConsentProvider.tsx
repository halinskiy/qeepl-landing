"use client";

import { useEffect, useRef, useState } from "react";

import { withBase } from "@/lib/base-path";

const STORAGE_KEY = "qeepl_consent";
const DATA_SOURCE = "src/components/consent/ConsentProvider.tsx";

// Site analytics are configured at build time. With neither set, the page
// loads no trackers, sets no cookies and shows no banner or cookie button.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";
export const SITE_ANALYTICS_ENABLED = Boolean(CLARITY_ID || PLAUSIBLE_DOMAIN);

// Custom event the footer "Cookie preferences" link dispatches to
// re-show the banner. GDPR Article 7(3) requires withdrawal of consent
// to be as easy as giving it -- this event makes that happen without a
// page reload.
const OPEN_EVENT = "qeepl:consent:open";

/**
 * `null` -- localStorage has not been checked yet (first render before
 * the post-mount effect fires). Treated as "not decided" for *display*
 * purposes: we render nothing until we know which way to go, which
 * prevents the banner from flashing on every visit for users who have
 * already declined or accepted (the storage read happens after mount,
 * so without this guard the banner SSR/hydrates as visible and then
 * disappears one tick later).
 */
type ConsentState = null | "unknown" | "accepted" | "declined";

/**
 * Programmatic API to reopen the banner from anywhere on the page.
 * Used by the footer "Cookie preferences" link.
 */
export function openConsentBanner() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_EVENT));
}

// The plausible global is declared in
// src/lib/track.ts -- the ConsentProvider only injects script tags
// here, it never calls these globals directly.

/**
 * ConsentProvider -- GDPR-compliant consent gate.
 *
 * Renders nothing unless site analytics are configured. When they are,
 * hides the banner if a decision is already stored and loads Microsoft
 * Clarity / Plausible only AFTER the visitor clicks Accept.
 *
 * Storage: localStorage `qeepl_consent` -> "accepted" | "declined".
 */
export function ConsentProvider() {
  // Starts as null so the banner does NOT render during SSR or before
  // the post-mount localStorage check completes. The first useEffect
  // sets it to "unknown" (no prior decision -> show banner) or to the
  // stored "accepted" / "declined" (already decided -> stay null-ish).
  const [state, setState] = useState<ConsentState>(null);
  // Tracks the choice the user made before the banner was reopened
  // via the footer link. If they swap from accepted -> declined we
  // hard-reload so the already-loaded Clarity / Plausible / X scripts
  // are evicted; same-session JS can't unload a vendor script cleanly.
  const previousChoiceRef = useRef<ConsentState>(null);
  const injectedRef = useRef(false);
  // Exit animation: the banner rises in via CSS, so it must SINK out the
  // same way instead of vanishing on click. `leaving` plays the reverse
  // keyframes, then the timeout commits the real decision (unmount).
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* localStorage blocked (private mode / corrupted) -- treat as unknown */
    }
    if (stored === "accepted") {
      previousChoiceRef.current = "accepted";
      setState("accepted");
    } else if (stored === "declined") {
      previousChoiceRef.current = "declined";
      setState("declined");
    } else {
      setState("unknown");
    }
  }, []);

  // Footer 'Cookie preferences' link dispatches this event. We flip
  // state back to "unknown" so the banner mounts again -- the user
  // can re-decide. Required by GDPR Article 7(3): withdrawal of
  // consent must be as easy as giving it.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = () => setState("unknown");
    window.addEventListener(OPEN_EVENT, handler);
    return () => window.removeEventListener(OPEN_EVENT, handler);
  }, []);

  // Inject analytics ONCE when consent flips to accepted.
  useEffect(() => {
    if (state !== "accepted") return;
    if (injectedRef.current) return;
    injectedRef.current = true;
    injectAnalytics();
  }, [state]);

  // Broadcast banner visibility so the persistent <CookieConsentButton />
  // can hide/show itself in sync. The two share the bottom-left corner
  // and must not stack. null (initial check pending) deliberately does
  // not dispatch -- the button stays unmounted until something
  // definitive lands.
  useEffect(() => {
    if (state === null) return;
    const event = new Event(
      state === "unknown"
        ? "qeepl:consent:banner-shown"
        : "qeepl:consent:banner-hidden"
    );
    window.dispatchEvent(event);
  }, [state]);

  function persist(value: "accepted" | "declined") {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      commit(value);
    }, 300);
  }

  function commit(value: "accepted" | "declined") {
    const prev = previousChoiceRef.current;
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* no-op; banner will reappear next visit */
    }
    previousChoiceRef.current = value;
    setState(value);
    // If the user was accepted before and now declined, the vendor
    // scripts are still alive in this page. Hard-reload so they're
    // truly evicted -- otherwise Clarity / Plausible / X keep firing
    // beacons until the next page load, which would violate the
    // withdrawal.
    if (prev === "accepted" && value === "declined") {
      eraseClarity();
      window.setTimeout(() => window.location.reload(), 150);
    }
  }

  if (!SITE_ANALYTICS_ENABLED) return null;
  if (state !== "unknown") return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-body"
      data-component="ConsentBanner"
      data-source={DATA_SOURCE}
      data-tokens="color-bg,color-border,color-text,color-text-muted,color-accent,radius-window,radius-pill,ease-out"
      className={`consent-banner${leaving ? " consent-banner--leaving" : ""}`}
    >
      <h2 id="consent-title" className="consent-banner__title">
        Help improve this site
      </h2>
      <p id="consent-body" className="consent-banner__body">
        May we use Microsoft Clarity, which sets cookies, to see how
        people use this site? Decline and it never loads. The Mac app is
        unaffected either way.
      </p>
      <div className="consent-banner__actions">
        <button
          type="button"
          onClick={() => persist("accepted")}
          className="cta-pill cta-pill--primary consent-banner__cta"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => persist("declined")}
          className="cta-pill cta-pill--ghost consent-banner__cta consent-banner__cta--ghost"
        >
          Decline
        </button>
      </div>
      <a href={withBase("/privacy-policy/")} className="consent-banner__policy">
        Read the Privacy Policy
      </a>
    </div>
  );
}

function injectAnalytics() {
  // Microsoft Clarity -- heatmaps + session replay.
  if (CLARITY_ID) {
    injectInline(
      `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${CLARITY_ID}");` +
        // Consent signal Clarity requires for visits from the EEA, UK and
        // Switzerland (enforced since 31 Oct 2025). The tag loads only
        // after Accept, so analytics storage is granted; ads stay denied.
        `window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});`
    );
  }

  // Plausible -- cookie-less but still consent-gated for the EU.
  if (PLAUSIBLE_DOMAIN) {
    const tag = document.createElement("script");
    tag.defer = true;
    tag.setAttribute("data-domain", PLAUSIBLE_DOMAIN);
    tag.src = "https://plausible.io/js/script.js";
    document.head.appendChild(tag);
    injectInline(
      `window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments) }`
    );
  }
}

// Withdrawal: Clarity's own call clears its cookies; the manual sweep
// covers a tag that has not finished loading. The page reloads after.
function eraseClarity() {
  const w = window as unknown as { clarity?: (...args: unknown[]) => void };
  try {
    w.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    w.clarity?.("consent", false);
  } catch {
    /* tag missing or blocked */
  }
  const host = window.location.hostname;
  for (const name of ["_clck", "_clsk", "CLID", "ANONCHK", "MR", "MUID", "SM"]) {
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

function injectInline(src: string) {
  const tag = document.createElement("script");
  tag.text = src;
  document.head.appendChild(tag);
}
