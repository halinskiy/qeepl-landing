"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { motion } from "framer-motion";

import { HeroVideo } from "@/components/hero/HeroVideo";
import { HeroChapters } from "@/components/hero/HeroChapters";
import { HeroSightProvider, useHeroSight } from "@/components/hero/HeroSightContext";
import {
  QEEPL_PRESENCE_LAYOUT_ID,
  QEEPL_PRESENCE_MORPH_TRANSITION,
  useHeroPresenceMode,
} from "@/components/presence/QeeplPresence";

import { copy } from "@/content/copy";
import { withBase } from "@/lib/base-path";
import { AppleIcon } from "@/components/icons/AppleIcon";
import { GithubIcon } from "@/components/icons/GithubIcon";

const DATA_SOURCE = "src/components/sections/Hero.tsx";

/** Stagger for the CSS entrance (.hero-enter in globals.css). */
function enterDelay(seconds: number): CSSProperties {
  return { "--hero-enter-delay": `${seconds}s` } as CSSProperties;
}

export function Hero() {
  const heroPresence = useHeroPresenceMode();
  const { hero } = copy;

  return (
    <HeroSightProvider>
    <section
      data-component="Hero"
      data-source={DATA_SOURCE}
      data-tokens="display-lg,font-serif,color-text,ease-out"
      className="relative w-full overflow-x-clip pt-[160px] pb-8 md:pt-[128px] md:pb-12"
    >
      {/* Atmospheric dot grid behind the demo, faded edges. */}
      <div
        aria-hidden
        className="dot-grid-surface pointer-events-none absolute inset-x-0 bottom-0 top-32 -z-10"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.6) 18%, rgba(0,0,0,0.6) 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.6) 18%, rgba(0,0,0,0.6) 82%, transparent 100%)",
        }}
      />

      {/* Two ambient accent-green blobs in the hero background.
       *  Pumble-style atmosphere in our own colour. Pure CSS, static,
       *  low opacity, large filter-blur so the edges feel like coloured
       *  fog rather than shapes. Sit behind every painted element and
       *  never receive pointer events. */}
      <div aria-hidden className="hero-blob hero-blob--tr" />
      <div aria-hidden className="hero-blob hero-blob--bl" />

      <div className="page-container">
        {/* Entrance is a CSS animation (.hero-enter), not a framer initial
            state: the text is in the static HTML at full opacity and reads
            without JavaScript; with motion off it simply shows. The 40px
            eyebrow block came out of the section's top padding, so the
            headline sits where it did. */}
        <div className="mx-auto max-w-[1100px] text-center [text-wrap:balance]">
          {hero.eyebrow && (
            <p
              className="hero-eyebrow hero-enter"
              style={enterDelay(0.04)}
              data-component="HeroEyebrow"
              data-source={DATA_SOURCE}
              data-tokens="ls-eyebrow,color-text-muted,font-sans"
            >
              {hero.eyebrow}
            </p>
          )}
          <h1
            className="hero-enter font-serif font-medium"
            style={{
              ...enterDelay(0.08),
              fontSize: "clamp(36px, 5.2vw, 72px)",
              lineHeight: "var(--lh-display)",
              letterSpacing: "var(--ls-display)",
              color: "var(--color-text)",
            }}
            data-component="HeroHeadline"
            data-source={DATA_SOURCE}
            data-tokens="display-lg,font-serif,lh-display,ls-display,color-text"
            data-pauseable
          >
            <HeadlineWithRec text={hero.headline} target={hero.headlineTarget} />
          </h1>

          <p
            className="hero-enter mx-auto mt-3 max-w-[640px]"
            style={{
              ...enterDelay(0.16),
              fontSize: "var(--text-body-lg)",
              lineHeight: "var(--lh-body)",
              color: "var(--color-text-muted)",
            }}
            data-component="HeroSubhead"
            data-source={DATA_SOURCE}
            data-tokens="body-lg,lh-body,color-text-muted,font-sans"
          >
            {hero.subhead.split(/\{\{(.+?)\}\}/).join("")}
          </p>

          <div
            className="hero-enter mt-[42px] flex flex-col items-center justify-center gap-3"
            style={enterDelay(0.24)}
            data-component="HeroCtas"
            data-source={DATA_SOURCE}
            data-tokens="radius-pill,color-accent,color-bg,ease-out"
          >
            {/* Download + "Releases on GitHub" sit side by side on desktop
                and stack on mobile. The second button opens the public
                release feed: every version, its notes and its files. */}
            <div className="flex w-full flex-col items-center gap-3 md:w-auto md:flex-row md:gap-4">
              <a
                href={withBase("/install/")}
                className="cta-pill cta-pill--primary inline-flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 text-[17px] font-medium md:w-auto md:min-w-[260px] md:px-9"
                data-track-event="cta_download_click"
                data-track-source="hero"
              >
                <AppleIcon size={28} />
                {hero.ctaPrimary}
              </a>
              {hero.ctaGithub && hero.githubUrl && (
                <a
                  href={hero.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Opaque white fill, not the usual transparent ghost: the
                  // hero blobs pass right under this button and their edge
                  // showed through the pill.
                  className="cta-pill cta-pill--ghost inline-flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-bg)] px-6 text-[17px] font-medium text-[var(--color-text)] md:w-auto md:min-w-[220px] md:px-9"
                  data-track-event="cta_github_click"
                  data-track-source="hero"
                >
                  <GithubIcon size={22} />
                  {hero.ctaGithub}
                </a>
              )}
            </div>
            {hero.ctaHint && (
              <p
                className="hero-cta-hint"
                data-component="HeroCtaHint"
                data-source={DATA_SOURCE}
                data-tokens="text-sm,color-text-subtle,font-sans"
              >
                {hero.ctaHint}
              </p>
            )}
          </div>
        </div>

        <div className="hero-demo-wrap mt-14 md:mt-20">
          {heroPresence.mode === "live" ? (
            // Live block: HeroVideo wrapped in motion.div with the
            // shared layoutId. When the user scrolls into HIW, the
            // sentinel flips pastHero true; this element unmounts, HIW's
            // window-wrap mounts with the same layoutId, and framer
            // FLIP-morphs the bounds. Visually the whole block flies
            // from Hero into HIW row 1.
            <motion.div
              layoutId={QEEPL_PRESENCE_LAYOUT_ID}
              transition={{ layout: QEEPL_PRESENCE_MORPH_TRANSITION }}
              className="hero-demo-live"
              data-component="HeroDemoLive"
            >
              <HeroVideo />
            </motion.div>
          ) : heroPresence.mode === "ghost" ? (
            // Past the handoff. HIW owns the layoutId now; Hero shows a
            // dashed placeholder so the page composition still reads
            // correctly when the user scrolls back up.
            <div className="hero-demo-ghost" aria-hidden="true" />
          ) : (
            // Motion disabled. No morph, no layoutId. Render the demo
            // flat, exactly as the pre-morph build did.
            <HeroVideo />
          )}
          {heroPresence.mode !== "ghost" && <HeroChapters />}
        </div>
      </div>
    </section>
    </HeroSightProvider>
  );
}

/**
 * HeadlineWithRec: splits the headline text once at `target` (the word
 * that toggles the canvas overview) and renders it as an inline button.
 * The word turns accent blue while the demo canvas is zoomed out to
 * every window, and back to text colour when the camera returns. If
 * `target` is not present in `text` the whole string renders untouched.
 */
function HeadlineWithRec({
  text,
  target,
}: {
  text: string;
  target: string;
}) {
  const idx = text.indexOf(target);
  const { overview, toggle } = useHeroSight();
  const recState = overview ? "recording" : "rest";
  const [squeezing, setSqueezing] = useState(false);
  const squeezeTimerRef = useRef<number | null>(null);
  // Fire the squeeze on EVERY state change (auto-flip + click).
  const prevOverviewRef = useRef(overview);

  useEffect(() => {
    if (prevOverviewRef.current !== overview) {
      prevOverviewRef.current = overview;
      setSqueezing(true);
      if (squeezeTimerRef.current)
        window.clearTimeout(squeezeTimerRef.current);
      squeezeTimerRef.current = window.setTimeout(
        () => setSqueezing(false),
        200,
      );
    }
  }, [overview]);

  useEffect(
    () => () => {
      if (squeezeTimerRef.current)
        window.clearTimeout(squeezeTimerRef.current);
    },
    [],
  );

  // Click handler: just flip the shared state. The squeeze fires
  // automatically via the effect above once `overview` flips.
  const flip = useCallback(() => toggle(), [toggle]);

  if (idx < 0) return <>{text}</>;
  const before = text.slice(0, idx);
  const after = text.slice(idx + target.length);

  return (
    <>
      {before}
      <span
        className={`hero-rec-pill${squeezing ? " hero-rec-pill--squeeze" : ""}`}
        data-rec={recState}
        role="button"
        tabIndex={0}
        aria-pressed={overview}
        aria-label={`${target}: zoom the canvas out to every window`}
        onClick={flip}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            flip();
          }
        }}
      >
        {target}
      </span>
      {after}
    </>
  );
}
