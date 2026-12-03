"use client";

import { useEffect, useRef, useState } from "react";

import { copy } from "@/content/copy";
import { useHeroSight } from "./HeroSightContext";

const DATA_SOURCE = "src/components/hero/HeroChapters.tsx";

const chapters = copy.hero.chapters;

function chapterAt(t: number) {
  let i = 0;
  while (i + 1 < chapters.length && t >= chapters[i + 1].at - 0.05) i++;
  return i;
}

/**
 * HeroChapters: the row of chapters under the hero video. The playing one
 * is marked and fills as it plays; a click plays the video from there. On
 * phones the row scrolls sideways and keeps the playing chapter in view.
 */
export function HeroChapters() {
  const { video, seek } = useHeroSight();
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!video) return;
    const update = () => {
      const t = video.currentTime;
      const i = chapterAt(t);
      const start = chapters[i].at;
      const end = i + 1 < chapters.length ? chapters[i + 1].at : video.duration || start + 10;
      setActive(i);
      setProgress(Math.min(1, Math.max(0, (t - start) / (end - start))));
    };
    video.addEventListener("timeupdate", update);
    video.addEventListener("seeked", update);
    return () => {
      video.removeEventListener("timeupdate", update);
      video.removeEventListener("seeked", update);
    };
  }, [video]);

  // Keep the playing chapter in view when the row scrolls (phones), without
  // moving the page.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    const left = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      className="hero-chapters"
      aria-label={copy.hero.chaptersLabel}
      data-component="HeroChapters"
      data-source={DATA_SOURCE}
      data-tokens="radius-pill,color-text,color-text-muted,color-border,color-accent,color-bg"
    >
      <ol ref={listRef} className="hero-chapters__list">
        {chapters.map((c, i) => (
          <li key={c.title}>
            <button
              type="button"
              className="hero-chapters__chip"
              aria-current={i === active ? "true" : undefined}
              onClick={() => seek(c.at + 0.01)}
            >
              <span
                aria-hidden
                className="hero-chapters__fill"
                style={{ transform: `scaleX(${i === active ? progress : 0})` }}
              />
              <span className="hero-chapters__title">{c.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
