"use client";

import { useEffect, useRef, useState } from "react";

import { withBase } from "@/lib/base-path";
import { useHeroSight } from "./HeroSightContext";
import "./HeroVideo.css";

const DATA_SOURCE = "src/components/hero/HeroVideo.tsx";

/**
 * HeroVideo: a screen recording of the real Qeepl (a test copy with a demo
 * shop project, real Claude Code in the simple view), edited in Remotion
 * (`video/`). It opens and ends on the whole canvas, so the loop has no seam,
 * and the poster is that first frame.
 *
 * The video starts only from script: with reduced motion it never loads and
 * the poster stays. Off screen it pauses.
 *
 * The root keeps the `.hero-library-demo` class: the hero -> How it works
 * morph and the HIW window share that frame.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const { toggle, attach } = useHeroSight();
  const [reveal, setReveal] = useState<"initial" | "visible" | "reduced">("initial");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";
    if (reduced) {
      setReveal("reduced");
      return;
    }
    const id = window.requestAnimationFrame(() => setReveal("visible"));

    attach(video);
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

  return (
    <div
      className="hero-library-demo hero-video"
      data-component="HeroVideo"
      data-source={DATA_SOURCE}
      data-reveal={reveal}
      onClick={toggle}
    >
      <video
        ref={ref}
        className="hero-video__media"
        muted
        loop
        playsInline
        preload="none"
        poster={withBase("/hero/hero-poster.webp")}
        width={1600}
        height={976}
        aria-label="Qeepl on a Mac: a Claude terminal finishes a task, a second terminal docks to it, a task note docks under it and its task spins, then the camera pulls out to every terminal, with the minimap and a question card"
      >
        <source src={withBase("/hero/hero.webm")} type="video/webm" />
        <source src={withBase("/hero/hero.mp4")} type="video/mp4" />
      </video>
    </div>
  );
}
