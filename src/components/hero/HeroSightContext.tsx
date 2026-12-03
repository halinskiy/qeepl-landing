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
 * Shared "in sight" state for the Hero block. Drives BOTH the tinted
 * headline word AND the HeroCanvasDemo camera, so the two stay in
 * lockstep: when the word turns blue the canvas zooms out to show every
 * window; when it goes back to rest the camera returns to one project.
 *
 * One auto-cycle lives here (warm-up -> overview -> rest -> loop).
 * Clicking the headline word or the canvas calls `toggle()`; the next
 * phase timer fires from the new state, so the cycle resumes instead of
 * restarting.
 */
type Ctx = {
  /** True while the canvas is zoomed out to the overview. */
  overview: boolean;
  /** Flip the state immediately. */
  toggle: () => void;
};

const HeroSightContext = createContext<Ctx | null>(null);

const WARM_UP_MS = 3_500;
const OVERVIEW_MS = 6_000;
const REST_MS = 7_000;

export function HeroSightProvider({ children }: { children: ReactNode }) {
  const [overview, setOverview] = useState(false);
  const warmedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const toggle = useCallback(() => {
    warmedRef.current = true;
    setOverview((prev) => !prev);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";
    if (reduced) return;

    const delay = !warmedRef.current
      ? WARM_UP_MS
      : overview
        ? OVERVIEW_MS
        : REST_MS;
    timerRef.current = window.setTimeout(() => {
      warmedRef.current = true;
      setOverview((prev) => !prev);
    }, delay);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [overview]);

  return (
    <HeroSightContext.Provider value={{ overview, toggle }}>
      {children}
    </HeroSightContext.Provider>
  );
}

export function useHeroSight(): Ctx {
  const ctx = useContext(HeroSightContext);
  // Outside the provider (e.g. the demo rendered on its own) the canvas
  // simply stays zoomed in.
  return ctx ?? { overview: false, toggle: () => {} };
}
