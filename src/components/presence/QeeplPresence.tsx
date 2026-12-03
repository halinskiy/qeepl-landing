"use client";

/**
 * QeeplPresence — scroll-anchored persistent affordance with three states.
 *
 * The presence flows through three render states tied to scroll position,
 * all sharing the framer-motion `layoutId="qeepl-presence"`:
 *
 *   A. WINDOW — the canvas window sticky inside the HowItWorks block.
 *      Rendered in-place by `HowItWorks.tsx` while the user is reading that
 *      section. (This file does NOT render state A; it only owns the
 *      `useQeeplPresenceMode` hook that HowItWorks consults.)
 *
 *   B. ORB — 56x56 (48x48 mobile) circle pinned bottom-right. Mounts when
 *      the user has scrolled past HowItWorks' upper-40% threshold and has
 *      NOT yet entered the form zone above the footer. Decorative only.
 *
 *   C. CARD — expanded download card pinned bottom-right at the same inset
 *      as the orb. Mounts when the user enters the form-zone sentinel
 *      (just before the FAQ). Copy comes from `copy.json#presenceCta`.
 *
 * Because only ONE of {window, orb, form} is mounted at a time and all
 * three carry the same `layoutId`, framer-motion interpolates the bounding
 * box, border-radius and content as the user scrolls — the window glides
 * to the corner as an orb, then the orb unfolds into a card.
 *
 * Motion killswitch: when `prefers-reduced-motion: reduce` is set OR the
 * project's `?motion=0` flag sets `<html data-motion="off">`, the orb AND
 * the card are both hidden — a corner-pinned, animation-justified
 * affordance with no animation would be intrusive and pointless. Instead,
 * the inline download section (`QeeplPresenceStaticSection`) renders in
 * normal page flow between Faq and Footer.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { LayoutGroup, motion, useReducedMotion } from "framer-motion";

import { copy } from "@/content/copy";
import { withBase } from "@/lib/base-path";
import { AppleIcon } from "@/components/icons/AppleIcon";

const DATA_SOURCE_PROVIDER =
  "src/components/presence/QeeplPresence.tsx";

// Doctrine easing + duration for the layout morph. Shared across all three
// states so the morph feels uniform regardless of which transition fires.
const MORPH_TRANSITION = {
  duration: 0.4,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
} as const;

// ---------------------------------------------------------------------------
// Context — shared scroll-state flags. `pastHowItWorks` flips when the user
// has read past the HowItWorks section; `pastFormZone` flips when they
// reach the bottom (just above the footer) where the form should open.
// ---------------------------------------------------------------------------

type QeeplPresenceContextValue = {
  /** True once the user has scrolled to (or past) the HowItWorks heading
   *  area. While false, the live-window layoutId belongs to the Hero
   *  block (mode "hero"). When it flips true, framer FLIPs the layoutId
   *  bounds from the Hero rect into the HIW row-1 rect -- the whole
   *  block visually flies from Hero into the first HIW slot. */
  pastHero: boolean;
  setPastHero: (value: boolean) => void;
  pastHowItWorks: boolean;
  setPastHowItWorks: (value: boolean) => void;
  pastFormZone: boolean;
  setPastFormZone: (value: boolean) => void;
  /** True while the corner element (orb or card) is actually MOUNTED. The
   *  inline Final CTA section yields to the corner only on this flag, never
   *  on a prediction: if client JS fails to run or the corner fails to
   *  mount for any reason, the section stays and the page always carries a
   *  download CTA (it is also prerendered into the static HTML). */
  cornerActive: boolean;
  setCornerActive: (value: boolean) => void;
  /** True when motion is disabled (reduced motion OR ?motion=0). Consumers
   *  use this to render the standard non-morphing window directly instead
   *  of the framer.motion variant, and the inline static contact section. */
  motionDisabled: boolean;
};

const QeeplPresenceContext = createContext<QeeplPresenceContextValue | null>(
  null,
);

function useQeeplPresence(): QeeplPresenceContextValue {
  const ctx = useContext(QeeplPresenceContext);
  if (!ctx) {
    // Soft fallback rather than a throw — the hook is consumed by sections
    // that may render in isolation in tests / story books.
    return {
      pastHero: false,
      setPastHero: () => {},
      pastHowItWorks: false,
      setPastHowItWorks: () => {},
      pastFormZone: false,
      setPastFormZone: () => {},
      cornerActive: false,
      setCornerActive: () => {},
      motionDisabled: true,
    };
  }
  return ctx;
}

/**
 * Provider — wraps the page in a LayoutGroup so the window, orb and form
 * share the same framer layout context for `layoutId` morphing. Renders
 * the orb AND the form at the page root so their `position: fixed` is
 * anchored to the viewport, not to a transformed ancestor. Only one of
 * {orb, form} is mounted at a time (driven by the `mode` selector below).
 */
export function QeeplPresenceProvider({ children }: { children: ReactNode }) {
  const [pastHero, setPastHero] = useState(false);
  const [pastHowItWorks, setPastHowItWorks] = useState(false);
  const [pastFormZone, setPastFormZone] = useState(false);
  const [cornerActive, setCornerActive] = useState(false);
  const framerPrefersReduced = useReducedMotion() ?? false;
  const [htmlMotionOff, setHtmlMotionOff] = useState(false);

  // Mirror the project's ?motion=0 doctrine flag. The pre-hydration script
  // in layout.tsx sets <html data-motion="off"> before first paint, but we
  // read it in an effect because SSR doesn't know which query string the
  // client will arrive with. Defaults to "on" until the client confirms.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () => {
      setHtmlMotionOff(document.documentElement.dataset.motion === "off");
    };
    check();
    // Re-check after the MotionProvider has had a chance to set the attr.
    const t = window.setTimeout(check, 50);
    return () => window.clearTimeout(t);
  }, []);

  const motionDisabled = framerPrefersReduced || htmlMotionOff;

  const value = useMemo<QeeplPresenceContextValue>(
    () => ({
      pastHero,
      setPastHero,
      pastHowItWorks,
      setPastHowItWorks,
      pastFormZone,
      setPastFormZone,
      cornerActive,
      setCornerActive,
      motionDisabled,
    }),
    [pastHero, pastHowItWorks, pastFormZone, cornerActive, motionDisabled],
  );

  return (
    <QeeplPresenceContext.Provider value={value}>
      <LayoutGroup id="qeepl-presence">
        {children}
        <QeeplPresenceCorner />
      </LayoutGroup>
    </QeeplPresenceContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Corner switch — mounts the orb (state B) OR the form (state C) at the
// page root. NO AnimatePresence wrapper: with both elements sharing the
// same `layoutId` inside a LayoutGroup, framer interpolates bounds + radius
// in a single render cycle when one unmounts and the other mounts. This
// avoids the dual-element artifact (huge rounded outline visible around
// the form during transition) that AnimatePresence's `popLayout` produced.
// ---------------------------------------------------------------------------

function QeeplPresenceCorner() {
  const { pastHowItWorks, pastFormZone, motionDisabled } = useQeeplPresence();

  // Motion killswitch: no corner at all. The inline Final CTA section
  // (QeeplPresenceStaticSection) carries the download call to action.
  if (motionDisabled) return null;
  if (!pastHowItWorks) return null;

  // ONE continuously-mounted element renders both corner states (orb and
  // card) and morphs between them by re-laying itself out. The previous
  // implementation mounted two separate `layoutId` elements and handed the
  // shared element over on unmount/mount — desktop Safari sometimes dropped
  // that handoff and the card never appeared, leaving the page without its
  // final morph. Keeping the node mounted removes the race entirely: the
  // `layout` prop animates bounds + radius in place.
  return <QeeplPresenceCornerBody isCard={pastFormZone} />;
}

// ---------------------------------------------------------------------------
// Corner body — orb (state B) and download card (state C) as ONE element.
//
// Orb: 56x56 (48 mobile) accent circle bottom-right; clicking starts the
// download (the /install/ page). Card: the orb unfolds into the download card at the same inset
// once the user crosses the form-zone sentinel, and folds back to the orb
// when they scroll back up. Same `layoutId` as the Hero/HIW window, so the
// window still FLIPs into the corner when this mounts.
// ---------------------------------------------------------------------------

function QeeplPresenceCornerBody({ isCard }: { isCard: boolean }) {
  const cta = copy.presenceCta;
  const { setCornerActive } = useQeeplPresence();

  // Announce the corner's LIVE presence so the inline Final CTA section can
  // step aside. Flag flips only while this element is truly mounted AND
  // actually visible: an adblocker's cosmetic filter can display:none the
  // node while React thinks it is fine (AdLock did exactly that,
  // 2026-08-31), and the page must never end up with no download CTA at
  // all. If the check finds the node hidden, the flag stays false and the
  // inline section keeps carrying the CTA.
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let cancelled = false;
    // Give the blocker's stylesheet a beat to apply before measuring.
    const t = window.setTimeout(() => {
      if (cancelled) return;
      const el = rootRef.current;
      const visible =
        !!el &&
        getComputedStyle(el).display !== "none" &&
        el.getBoundingClientRect().width > 0;
      setCornerActive(visible);
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      setCornerActive(false);
    };
  }, [setCornerActive]);

  // Card state: `bottom` is recomputed on scroll so the card pins above the
  // footer baseline ("© 2026 Qeepl…") once the baseline approaches the
  // viewport bottom — user feedback 2026-05-25 ("должен еще ниже опускаться
  // вплоть до высоты © ..."). Listener stays attached across both states so
  // the morph never waits on a fresh subscription.
  const [bottomPx, setBottomPx] = useState(32);
  useEffect(() => {
    if (typeof window === "undefined") return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const baseline = document.querySelector(".site-footer__baseline");
      const viewportH = window.innerHeight;
      if (!baseline) {
        setBottomPx(32);
        return;
      }
      const r = (baseline as HTMLElement).getBoundingClientRect();
      if (r.bottom >= viewportH) {
        setBottomPx(32);
      } else {
        setBottomPx(Math.max(32, Math.round(viewportH - r.bottom)));
      }
    };
    const onScrollOrResize = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  const handleOrbClick = () => {
    if (typeof window === "undefined") return;
    window.location.assign(withBase(copy.presenceCta.ctaHref));
  };

  // NOTE: no position / right / bottom / zIndex here — that geometry lives
  // in the .presence-corner classes (globals.css). Putting "position: fixed"
  // together with "z-index" into the inline style attribute gets the element
  // display:none'd by AdLock-class blockers.
  const orbStyle = {
    width: "56px",
    height: "56px",
    background: "var(--color-accent)",
    border: "1px solid var(--color-accent)",
    borderRadius: "9999px",
    boxShadow: "none",
    pointerEvents: "auto",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
    padding: 0,
    boxSizing: "border-box",
    overflow: "hidden",
    color: "#ffffff",
  } as const;

  const cardStyle = {
    ["--presence-bottom" as string]: `${bottomPx}px`,
    width: "360px",
    height: "auto",
    background: "var(--color-bg)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-window)",
    // Two-stop shadow matches the nav pill so both floating surfaces feel
    // like a family.
    boxShadow:
      "0 4px 12px rgba(0, 0, 0, 0.05), 0 16px 32px rgba(0, 0, 0, 0.08)",
    pointerEvents: "auto",
    cursor: "default",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "flex-start",
    gap: "16px",
    padding: "22px",
    boxSizing: "border-box",
    overflow: "hidden",
    color: "var(--color-text)",
  } as const;

  return (
    <motion.div
      ref={rootRef}
      layoutId="qeepl-presence"
      layout
      className={
        "presence-corner " +
        (isCard ? "presence-corner--card" : "presence-corner--orb")
      }
      data-component="QeeplPresenceCorner"
      data-state={isCard ? "card" : "orb"}
      data-source={DATA_SOURCE_PROVIDER}
      data-tokens="color-bg,color-border,color-text,color-accent,radius-window,font-serif,font-sans"
      role={isCard ? "region" : "button"}
      aria-label="Download Qeepl"
      tabIndex={isCard ? undefined : 0}
      onClick={isCard ? undefined : handleOrbClick}
      onKeyDown={
        isCard
          ? undefined
          : (e: React.KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOrbClick();
              }
            }
      }
      style={isCard ? cardStyle : orbStyle}
      whileHover={isCard ? undefined : { scale: 1.06 }}
      whileTap={isCard ? undefined : { scale: 0.96 }}
      transition={{ layout: MORPH_TRANSITION }}
    >
      {isCard ? (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "24px",
                lineHeight: 1.18,
                letterSpacing: "-0.012em",
                color: "var(--color-text)",
                margin: 0,
              }}
            >
              {cta.heading}
            </h3>
            <p
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "14px",
                lineHeight: 1.5,
                color: "var(--color-text-muted)",
                margin: 0,
              }}
            >
              {cta.subhead}
            </p>
          </div>
          <a
            href={withBase(cta.ctaHref)}
            data-track-event="cta_download_click"
            data-track-source="presence-card"
            className="cta-pill cta-pill--primary inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 text-[15px] font-medium"
          >
            <AppleIcon size={24} />
            {cta.cta}
          </a>
        </>
      ) : (
        <CloudDownloadIcon />
      )}
      <style>{`
        @media (max-width: 640px) {
          [data-component="QeeplPresenceCorner"][data-state="orb"] {
            width: 48px !important;
            height: 48px !important;
            right: 28px !important;
            bottom: max(28px, calc(env(safe-area-inset-bottom, 0px) + 28px)) !important;
          }
          /* Mobile card: equal insets on left + right + bottom so it is
           * symmetrically pinned, not cornered. */
          [data-component="QeeplPresenceCorner"][data-state="card"] {
            width: auto !important;
            left: 28px !important;
            right: 28px !important;
            bottom: max(28px, calc(env(safe-area-inset-bottom, 0px) + 28px)) !important;
          }
        }
        [data-component="QeeplPresenceCorner"][data-state="orb"]:hover {
          background: var(--color-accent-hover, var(--color-accent)) !important;
        }
        [data-component="QeeplPresenceCorner"][data-state="orb"]:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 3px;
        }
      `}</style>
    </motion.div>
  );
}

// Lucide CloudDownload icon, inlined (no lucide-react dependency).
function CloudDownloadIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 13v8l-4-4" />
      <path d="m12 21 4-4" />
      <path d="M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Sentinels — scroll-tied targets that flip the two scroll flags. Both use
// the same rAF-throttled `getBoundingClientRect` measure pattern; an
// IntersectionObserver threshold-0 can miss state for a 1px-tall element
// that crosses the viewport in a single scroll frame.
// ---------------------------------------------------------------------------

export function QeeplPresenceSentinel() {
  const { setPastHowItWorks, motionDisabled } = useQeeplPresence();

  useEffect(() => {
    if (motionDisabled) {
      // Never engage the orb when motion is off. Make sure the flag stays
      // false in case it was set true before the bootstrap script ran.
      setPastHowItWorks(false);
      return;
    }
    if (typeof window === "undefined") return;
    const el = document.getElementById("qeepl-presence-sentinel");
    if (!el) return;

    let raf = 0;
    let lastPast: boolean | null = null;

    const measure = () => {
      raf = 0;
      const sentinel = document.getElementById("qeepl-presence-sentinel");
      if (!sentinel) return;
      const rect = sentinel.getBoundingClientRect();
      // `past` fires earlier than top-of-viewport: when the sentinel has
      // scrolled into the upper 40% of the viewport. Matches user reading
      // the last HowItWorks pillar and starting to move away — orb morphs
      // in as they leave the section, not after they're two sections gone.
      const past = rect.top < window.innerHeight * 0.4;
      if (past !== lastPast) {
        lastPast = past;
        setPastHowItWorks(past);
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(measure);
    };

    // Measure once on mount so the initial state reflects current scroll.
    measure();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [setPastHowItWorks, motionDisabled]);

  return (
    <div
      id="qeepl-presence-sentinel"
      aria-hidden="true"
      style={{
        width: "100%",
        height: "1px",
        pointerEvents: "none",
        // Zero visual footprint. Pure scroll anchor.
      }}
    />
  );
}

/**
 * Form-zone sentinel — placed where the Newsletter section used to sit
 * (between Faq and Footer in page.tsx). When the sentinel scrolls into
 * the upper 40% of the viewport (matches the existing trigger pattern),
 * `pastFormZone` flips true and the orb morphs into the form card.
 *
 * Renders as a zero-height anchor so it occupies no visual space — the
 * old Newsletter section is going away, not being replaced inline.
 */
export function QeeplPresenceFormSentinel() {
  const { setPastFormZone, motionDisabled } = useQeeplPresence();

  useEffect(() => {
    if (motionDisabled) {
      setPastFormZone(false);
      return;
    }
    if (typeof window === "undefined") return;
    const el = document.getElementById("qeepl-presence-form-sentinel");
    if (!el) return;

    let raf = 0;
    let lastPast: boolean | null = null;

    const measure = () => {
      raf = 0;
      const sentinel = document.getElementById("qeepl-presence-form-sentinel");
      if (!sentinel) return;
      const rect = sentinel.getBoundingClientRect();
      const past = rect.top < window.innerHeight * 0.4;
      if (past !== lastPast) {
        lastPast = past;
        setPastFormZone(past);
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [setPastFormZone, motionDisabled]);

  return (
    <div
      id="qeepl-presence-form-sentinel"
      aria-hidden="true"
      style={{
        width: "100%",
        height: 0,
        margin: 0,
        pointerEvents: "none",
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// Static fallback section — for `prefers-reduced-motion` / `?motion=0`. The
// corner-pinned orb/form would be intrusive without animation justification,
// so in reduced-motion mode the contact form appears inline in page flow
// instead, slotted where the old Newsletter section used to live.
// ---------------------------------------------------------------------------

export function QeeplPresenceStaticSection() {
  const { cornerActive } = useQeeplPresence();
  const cta = copy.presenceCta;
  // Mobile: a fixed-corner card stomps on footer content, so the
  // download CTA moves inline at the bottom of the page even when
  // motion is on. Desktop keeps the floating morphing card unless
  // motion is disabled.
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // The section yields ONLY to a corner element that is literally mounted
  // right now (desktop, motion on, user past HowItWorks), and stays on
  // mobile where the corner card overlaps footer content. Everywhere else,
  // including prerendered static HTML and any tab where client JS failed to
  // run, this section IS the download CTA. Never gate it on a prediction
  // (motion flags, viewport) alone: that is exactly how the page shipped
  // with no CTA at the bottom when a stale tab's JS died (2026-08-31).
  if (cornerActive && !isMobile) return null;

  return (
    <section
      id="download-cta"
      data-component="QeeplPresenceStaticSection"
      data-source={DATA_SOURCE_PROVIDER}
      data-tokens="color-bg,color-border,color-text,color-text-muted,color-accent,radius-pill,font-serif,font-sans"
      className="presence-static"
    >
      <div className="page-container">
        <div className="presence-static__inner">
          <h2 className="presence-static__heading">{cta.heading}</h2>
          <p className="presence-static__subhead">{cta.subhead}</p>

          <a
            href={withBase(cta.ctaHref)}
            data-track-event="cta_download_click"
            data-track-source="presence-static"
            className="cta-pill cta-pill--primary inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-pill)] px-7 text-[15px] font-medium"
            style={{ marginTop: 12 }}
          >
            <AppleIcon size={22} />
            {cta.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// HowItWorks consumer hook — decides whether the in-section live window
// should render with the framer layoutId. With three states now, the orb
// OR form takes ownership of the layoutId once the user is past HowItWorks.
// ---------------------------------------------------------------------------

/**
 * Read whether the HIW window-state should be rendered.
 *
 * Returns:
 *  - { mode: "static" } — motion disabled, render the plain window without
 *    any layoutId or AnimatePresence wrapping.
 *  - { mode: "hero" }   — user is still in Hero; HIW should NOT render its
 *    window-wrap because Hero owns the layoutId for the live block. The
 *    HIW row-1 slot shows only a dashed ghost placeholder.
 *  - { mode: "window" } — render the window WITH layoutId="qeepl-presence"
 *    so framer can morph it into the orb when the user scrolls past.
 *  - { mode: "hidden" } — user is past HowItWorks; window is unmounted so
 *    the orb (or form) mounted at the layout level owns the layoutId.
 */
export function useQeeplPresenceMode():
  | { mode: "static" }
  | { mode: "hero" }
  | { mode: "window" }
  | { mode: "hidden" } {
  const { pastHero, pastHowItWorks, motionDisabled } = useQeeplPresence();
  if (motionDisabled) return { mode: "static" };
  if (pastHowItWorks) return { mode: "hidden" };
  if (!pastHero) return { mode: "hero" };
  return { mode: "window" };
}

/**
 * Mirror hook for the Hero section. Tells Hero whether to render its
 * HeroLibraryDemo wrapped in the layoutId motion element (the morph
 * source) or just the static dashed placeholder.
 *
 * Returns:
 *  - { mode: "static" }   — motion disabled, render HeroLibraryDemo flat.
 *  - { mode: "live" }     — render HeroLibraryDemo inside a motion.div
 *    that carries the shared `layoutId="qeepl-presence"`. When pastHero
 *    flips true, framer FLIP-morphs its bounds into the HIW window slot.
 *  - { mode: "ghost" }    — user has scrolled past the Hero -> HIW
 *    handoff. HIW owns the layoutId; Hero shows only a dashed placeholder
 *    so the heading still reads "this is where the window lived".
 */
export function useHeroPresenceMode():
  | { mode: "static" }
  | { mode: "live" }
  | { mode: "ghost" } {
  const { pastHero, motionDisabled } = useQeeplPresence();
  if (motionDisabled) return { mode: "static" };
  if (!pastHero) return { mode: "live" };
  return { mode: "ghost" };
}

/**
 * Sentinel placed at the top of the .hiw-track. `pastHero` flips true
 * when row 1's ghost is approaching the viewport's vertical centre
 * from below, so the morph lands the block at row 1's natural slot
 * by the time the user is reading "Record from anywhere".
 *
 * Trigger math: HIW row 1's window-wrap sits 35vh below the sentinel
 * (sentinel = .hiw-track top, row 1 = top + 35vh). We want the morph
 * to fire while the user is still mid-scroll, before they reach row 1.
 * Firing when sentinel.top crosses 50% of the viewport puts row 1 at
 * roughly 85% (entering from below); over the 400 ms framer FLIP, the
 * user typically scrolls another ~10-20vh and row 1 settles around
 * the viewport centre by the time the animation completes. The framer
 * FLIP destination tracks row 1's *live* rect each frame, so the block
 * lands exactly on the dashed placeholder regardless of scroll speed
 * during the animation -- no fixed-position freeze, no jump on release.
 *
 * Bidirectional: when the user scrolls back up and the sentinel re-
 * enters the viewport (top > 50%), `pastHero` flips false and the
 * block morphs back to its Hero slot.
 *
 * Implementation: rAF-throttled scroll listener, single
 * getBoundingClientRect read per frame, no layout thrash.
 */
export function QeeplPresenceHeroSentinel() {
  const { setPastHero, motionDisabled } = useQeeplPresence();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (motionDisabled) return;
    if (typeof window === "undefined") return;
    const el = ref.current;
    if (!el) return;
    let rafId = 0;
    const tick = () => {
      rafId = 0;
      const top = el.getBoundingClientRect().top;
      setPastHero(top <= window.innerHeight * 0.5);
    };
    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };
    schedule(); // initial state
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [motionDisabled, setPastHero]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: 1,
        height: 1,
        pointerEvents: "none",
        opacity: 0,
      }}
    />
  );
}

export const QEEPL_PRESENCE_LAYOUT_ID = "qeepl-presence";
export const QEEPL_PRESENCE_MORPH_TRANSITION = MORPH_TRANSITION;
