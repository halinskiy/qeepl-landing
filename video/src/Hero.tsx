import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CAMERA, FPS, H, PLACED, SRC_H, SRC_W, W, type Cam, type Src } from "./timeline";

// Everything on screen is the recording itself: the pointer, its hovers and
// clicks are Qeepl's own. The edit only cuts, speeds up the waits and moves
// a camera over the frame.

const ease = Easing.bezier(0.65, 0, 0.35, 1);

function camAt(keys: Cam[], s: number): Cam {
  if (s <= keys[0].at) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (s <= b.at) {
      const k = b.at === a.at ? 1 : ease((s - a.at) / (b.at - a.at));
      return {
        at: s,
        z: a.z * Math.pow(b.z / a.z, k),
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
      };
    }
  }
  return keys[keys.length - 1];
}

/** The camera never shows past the recording's edge. */
function clamp(c: Cam): Cam {
  const z = Math.max(1, c.z);
  const hw = SRC_W / 2 / z;
  const hh = SRC_H / 2 / z;
  return {
    ...c,
    z,
    x: Math.min(Math.max(c.x, hw), SRC_W - hw),
    y: Math.min(Math.max(c.y, hh), SRC_H - hh),
  };
}

const VIDEO: Record<Src, string> = {
  t1: staticFile("footage/v2/t1.mp4"),
  t2: staticFile("footage/v2/t2.mp4"),
  t3: staticFile("footage/v2/t3.mp4"),
  t3b: staticFile("footage/v2/t3b.mp4"),
  t5: staticFile("footage/v2/t5.mp4"),
  t7: staticFile("footage/v2/t7.mp4"),
  t8: staticFile("footage/v2/t8.mp4"),
  t9: staticFile("footage/v2/t9.mp4"),
};

const Layer: React.FC<{ index: number; t: number }> = ({ index, t }) => {
  const p = PLACED[index];
  const local = Math.max(0, t - p.start);
  const s = p.from + local * p.rate; // the take's own clock
  const c = clamp(camAt(CAMERA[p.src], s));
  const scale = (c.z * W) / SRC_W;
  const opacity = p.fade && local < p.fade ? ease(local / p.fade) : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SRC_W,
          height: SRC_H,
          transformOrigin: "0 0",
          transform: `translate(${W / 2}px, ${H / 2}px) scale(${scale}) translate(${-c.x}px, ${-c.y}px)`,
        }}
      >
        <OffthreadVideo
          src={VIDEO[p.src]}
          muted
          trimBefore={Math.round(p.from * FPS)}
          playbackRate={p.rate}
          style={{ width: SRC_W, height: SRC_H, display: "block" }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1c1c1e" }}>
      {PLACED.map((p, i) => (
        <Sequence key={i} from={Math.round(p.start * FPS)} durationInFrames={Math.round(p.dur * FPS) + 1} layout="none">
          <Layer index={i} t={t} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
