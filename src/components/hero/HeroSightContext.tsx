"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Shared "in sight" state for the Hero block: the tinted headline word
 * follows the hero video. While the video shows every window at once (it
 * opens on the overview and ends on it, see video/src/timeline.ts) the
 * word is accent blue; while it is close on one terminal the word rests.
 *
 * Clicking the word or the video calls `toggle()`: from a close-up it jumps
 * to the camera pulling out, from the overview to the fly into a terminal.
 */
type Ctx = {
  /** True while the video shows the whole canvas. */
  overview: boolean;
  /** Jump to the other view. */
  toggle: () => void;
  /** The hero video registers itself here (null on unmount). */
  attach: (video: HTMLVideoElement | null) => void;
};

/** Seconds of hero.mp4 where the whole canvas is in frame. */
const OVERVIEW_UNTIL = 2.05;
const OVERVIEW_FROM = 26.5;
/** Where `toggle()` jumps: the camera pulling out, the fly into checkout. */
const PULL_OUT_AT = 25.95;
const FLY_IN_AT = 2.0;

const isOverview = (t: number) => t < OVERVIEW_UNTIL || t >= OVERVIEW_FROM;

const HeroSightContext = createContext<Ctx | null>(null);

export function HeroSightProvider({ children }: { children: ReactNode }) {
  // The poster is the overview, so the word starts blue.
  const [overview, setOverview] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);

  const attach = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    setVideo(el);
  }, []);

  useEffect(() => {
    if (!video) return;
    let raf = 0;
    const tick = () => {
      setOverview(isOverview(video.currentTime));
      raf = window.requestAnimationFrame(tick);
    };
    const start = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      window.cancelAnimationFrame(raf);
      setOverview(isOverview(video.currentTime));
    };
    video.addEventListener("play", start);
    video.addEventListener("pause", stop);
    video.addEventListener("seeked", stop);
    if (!video.paused) start();
    return () => {
      window.cancelAnimationFrame(raf);
      video.removeEventListener("play", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("seeked", stop);
    };
  }, [video]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v || v.readyState < 1) return;
    v.currentTime = isOverview(v.currentTime) ? FLY_IN_AT : PULL_OUT_AT;
    if (v.paused) void v.play().catch(() => {});
  }, []);

  return (
    <HeroSightContext.Provider value={{ overview, toggle, attach }}>
      {children}
    </HeroSightContext.Provider>
  );
}

export function useHeroSight(): Ctx {
  const ctx = useContext(HeroSightContext);
  // Outside the provider (the video on its own) nothing is linked.
  return ctx ?? { overview: true, toggle: () => {}, attach: () => {} };
}
