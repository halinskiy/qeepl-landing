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
 * Shared state of the Hero block around its video (video/src/timeline.ts):
 *
 * - `overview`: the tinted headline word follows the video. While it shows
 *   the whole canvas (the first moment, and the last chapter zoomed out
 *   over every window) the word is accent blue; otherwise it rests.
 *   Clicking the word calls `toggle()`: from a close-up it jumps to the
 *   camera pulling out, from the overview to the fly into a terminal.
 * - `video` and `seek()`: the chapter row under the video reads the time
 *   and jumps to a chapter.
 */
type Ctx = {
  /** True while the video shows the whole canvas. */
  overview: boolean;
  /** Jump to the other view. */
  toggle: () => void;
  /** Play from `at` seconds; loads the video first if it never did. */
  seek: (at: number) => void;
  /** The hero video element, once mounted. */
  video: HTMLVideoElement | null;
  /** The hero video registers itself here (null on unmount). */
  attach: (video: HTMLVideoElement | null) => void;
};

/** Seconds of hero.mp4 where the whole canvas is in frame. */
const OVERVIEW_UNTIL = 1.6;
const OVERVIEW_FROM = 134.6;
const OVERVIEW_TO = 140.6;
/** Where `toggle()` jumps: the camera pulling out, the double click flying in. */
const PULL_OUT_AT = 132.9;
const FLY_IN_AT = 139.8;

const isOverview = (t: number) => t < OVERVIEW_UNTIL || (t >= OVERVIEW_FROM && t < OVERVIEW_TO);

const HeroSightContext = createContext<Ctx | null>(null);

export function HeroSightProvider({ children }: { children: ReactNode }) {
  // The poster is the first frame, the canvas over the desktop.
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

  const seek = useCallback((at: number) => {
    const v = videoRef.current;
    if (!v) return;
    const go = () => {
      v.currentTime = at;
      void v.play().catch(() => {});
    };
    if (v.readyState >= 1) {
      go();
    } else {
      // With reduced motion the video never loaded: a click is consent.
      v.addEventListener("loadedmetadata", go, { once: true });
      v.preload = "auto";
      v.load();
    }
  }, []);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    seek(isOverview(v.currentTime) ? FLY_IN_AT : PULL_OUT_AT);
  }, [seek]);

  return (
    <HeroSightContext.Provider value={{ overview, toggle, seek, video, attach }}>
      {children}
    </HeroSightContext.Provider>
  );
}

export function useHeroSight(): Ctx {
  const ctx = useContext(HeroSightContext);
  // Outside the provider (the video on its own) nothing is linked.
  return ctx ?? { overview: true, toggle: () => {}, seek: () => {}, video: null, attach: () => {} };
}
