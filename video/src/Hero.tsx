import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { resolveCursor } from "@remotion/mac-cursors";
import { FADE, FPS, H, PLACED, SCENES, SPANS, W, type Take } from "./timeline";
import TRACE from "./trace.json";

// The frame is the recording: no camera moves, no drawn clicks. On top go
// the pointer (the standard macOS arrow where the real pointer was) and a
// caption per scene that says what the scene shows.

const ACCENT = "#2f6fdb";
const ease = Easing.bezier(0.33, 0, 0.2, 1);

const fontsReady = delayRender("IBM Plex Sans");
Promise.all(
  [
    ["400", "IBMPlexSans-Regular.ttf"],
    ["500", "IBMPlexSans-Medium.ttf"],
    ["600", "IBMPlexSans-SemiBold.ttf"],
  ].map(([weight, file]) =>
    new FontFace("Plex", `url(${staticFile(`fonts/${file}`)})`, { weight }).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fontsReady));

const VIDEO = Object.fromEntries(
  SCENES.map((s) => [s.take, staticFile(`footage/v3/${s.take}.mp4`)]),
) as Record<Take, string>;

const TRACES = TRACE as unknown as Record<Take, [number, number, number][]>;

/** Where the pointer was at `s` seconds into the take. */
function pointerAt(take: Take, s: number): [number, number] | null {
  const pts = TRACES[take];
  if (!pts || pts.length === 0) return null;
  if (s <= pts[0][0]) return [pts[0][1], pts[0][2]];
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid][0] <= s) lo = mid;
    else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[lo + 1];
  if (!b) return [a[1], a[2]];
  const k = (s - a[0]) / Math.max(1e-6, b[0] - a[0]);
  // Samples come every ~16 ms while it moves; a longer gap is a rest.
  if (b[0] - a[0] > 0.1) return [a[1], a[2]];
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

const ARROW = resolveCursor("default")!;
const SCALE = W / 1440; // one screen point of the Air in frame pixels
const ARROW_SIZE = 32 * SCALE;

const Pointer: React.FC<{ take: Take; s: number }> = ({ take, s }) => {
  const p = pointerAt(take, s);
  if (!p) return null;
  return (
    <Img
      src={ARROW.src}
      style={{
        position: "absolute",
        left: p[0] - ARROW.hotspot.x * SCALE,
        top: p[1] - ARROW.hotspot.y * SCALE,
        width: ARROW_SIZE,
        height: ARROW_SIZE,
      }}
    />
  );
};

const Piece: React.FC<{ index: number; t: number }> = ({ index, t }) => {
  const p = PLACED[index];
  const local = Math.max(0, t - p.start);
  const s = p.from + local * p.rate;
  const opacity = p.fade ? interpolate(local, [0, p.fade], [0, 1], { extrapolateRight: "clamp", easing: ease }) : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <OffthreadVideo
        src={VIDEO[p.take]}
        muted
        trimBefore={Math.round(p.from * FPS)}
        playbackRate={p.rate}
        style={{ width: W, height: H, display: "block" }}
      />
      {SCENES[p.scene].cursor ? <Pointer take={p.take} s={s} /> : null}
    </AbsoluteFill>
  );
};

const FastForward: React.FC = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden>
    <path d="M1 1.5v13l9.5-6.5z M11 1.5v13l9.5-6.5z" fill="currentColor" />
  </svg>
);

const Caption: React.FC<{ scene: number; t: number }> = ({ scene, t }) => {
  const s = SCENES[scene];
  const span = SPANS[scene];
  const inAt = span.start + (scene === 0 ? 0.3 : FADE * 0.6);
  const outAt = scene === SCENES.length - 1 ? span.end - 0.4 : span.end - FADE;
  const show = interpolate(t, [inAt, inAt + 0.45, outAt - 0.3, outAt], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  if (show <= 0) return null;
  const seg = PLACED.find((p) => p.scene === scene && t >= p.start && t < p.start + p.dur);
  const chip = seg?.chip ? seg.rate : null;
  const chipIn = seg?.chip
    ? interpolate(t, [seg.start, seg.start + 0.25, seg.start + seg.dur - 0.2, seg.start + seg.dur], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const edge = 48;
  return (
    <div
      style={{
        position: "absolute",
        ...(s.pos === "br" ? { right: edge } : { left: edge }),
        ...(s.pos === "tl" ? { top: edge } : { bottom: edge }),
        maxWidth: 880,
        padding: "24px 32px 26px",
        borderRadius: 20,
        background: "rgba(18, 19, 22, 0.84)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.35)",
        fontFamily: "Plex, sans-serif",
        opacity: show,
        transform: `translateY(${(1 - show) * (s.pos === "tl" ? -16 : 16)}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 44, lineHeight: 1.15, fontWeight: 600, color: "#fff", letterSpacing: "-0.01em" }}>
          {s.title}
        </div>
        {chip ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              background: ACCENT,
              color: "#fff",
              fontSize: 26,
              fontWeight: 500,
              opacity: chipIn,
            }}
          >
            <FastForward />
            {`${chip}×`}
          </div>
        ) : null}
      </div>
      <div style={{ marginTop: 8, fontSize: 30, lineHeight: 1.35, fontWeight: 400, color: "rgba(236, 239, 245, 0.74)" }}>
        {s.line}
      </div>
    </div>
  );
};

export const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1c1c1e" }}>
      {PLACED.map((p, i) => (
        <Sequence key={i} from={Math.round(p.start * FPS)} durationInFrames={Math.round(p.dur * FPS) + 1} layout="none">
          <Piece index={i} t={t} />
        </Sequence>
      ))}
      {SCENES.map((_, i) => (
        <Caption key={i} scene={i} t={t} />
      ))}
    </AbsoluteFill>
  );
};
