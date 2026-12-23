"use client";

import { useEffect, useRef, useState } from "react";

import { withBase } from "@/lib/base-path";
import { useHeroSight } from "./HeroSightContext";
import "./HeroVideo.css";

const DATA_SOURCE = "src/components/hero/HeroVideo.tsx";

/**
 * HeroVideo: a screen recording of the real Qeepl (a test copy with a demo
 * shop project and real Claude Code) over the macOS desktop, edited in
 * Remotion (`video/`). Every pointer move, hover and click in it is real;
 * the edit only cuts, speeds up the waits and moves a camera. About two and
 * a half minutes in chapters (HeroChapters under it jumps between them).
 *
 * The video starts only from script: with reduced motion it stays on the
 * poster until a chapter is picked. Off screen it pauses. A click on the
 * video pauses or plays it.
 *
 * The root keeps the `.hero-library-demo` class: the hero -> How it works
 * morph and the HIW window share that frame.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const { attach } = useHeroSight();
  const [reveal, setReveal] = useState<"initial" | "visible" | "reduced">("initial");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    attach(video);
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";
    if (reduced) {
      setReveal("reduced");
      return () => attach(null);
    }
    const id = window.requestAnimationFrame(() => setReveal("visible"));

    video.preload = "auto";
    const play = () => void video.play().catch(() => {});
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? play() : video.pause()),
        { rootMargin: "120px 0px" },
      );
      io.observe(video);
    } else {
      play();
    }
    return () => {
      window.cancelAnimationFrame(id);
      io?.disconnect();
      attach(null);
    };
  }, [attach]);

  const playPause = () => {
    const v = ref.current;
    if (!v || v.readyState < 1) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div
      className="hero-library-demo hero-video"
      data-component="HeroVideo"
      data-source={DATA_SOURCE}
      data-reveal={reveal}
      onClick={playPause}
    >
      <video
        ref={ref}
        className="hero-video__media"
        muted
        loop
        playsInline
        preload="none"
        poster={withBase("/hero/hero-poster.webp")}
        width={1920}
        height={1160}
        aria-label="Qeepl over the macOS desktop: seven agents at work on one canvas, a new terminal from the plus in a free cell, Claude adds a feature beside its tests, a note docked to it, Claude plans in the note and asks a question on a card, an agent opens a terminal under itself, a window put to sleep and woken, a window dragged to a free cell, then the whole canvas and a double click flying back in"
      >
        <source src={withBase("/hero/hero.webm")} type="video/webm" />
        <source src={withBase("/hero/hero.mp4")} type="video/mp4" />
      </video>
    </div>
  );
}
