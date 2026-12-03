import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  CAMERA,
  CHECKOUT_CLOSE,
  CHECKOUT_OVERVIEW,
  CLICKS,
  FLY_END,
  FLY_START,
  FPS,
  H,
  PLACED,
  POINTER,
  W,
  type Cam,
} from "./timeline";

const ease = Easing.bezier(0.65, 0, 0.35, 1);

function camAt(t: number): Cam {
  if (t <= CAMERA[0].t) return CAMERA[0];
  for (let i = 1; i < CAMERA.length; i++) {
    const a = CAMERA[i - 1];
    const b = CAMERA[i];
    if (t <= b.t) {
      const k = b.t === a.t ? 1 : ease((t - a.t) / (b.t - a.t));
      return {
        t,
        z: a.z * Math.pow(b.z / a.z, k),
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
      };
    }
  }
  return CAMERA[CAMERA.length - 1];
}

/** Keeps the frame filled: the camera never shows past the recording's edge. */
function clampCam(c: Cam): Cam {
  const hw = W / 2 / c.z;
  const hh = H / 2 / c.z;
  return {
    ...c,
    x: Math.min(Math.max(c.x, hw), W - hw),
    y: Math.min(Math.max(c.y, hh), H - hh),
  };
}

/** Maps frame point (x, y) to screen point (px, py) at zoom z. */
function transform(z: number, x: number, y: number, px = W / 2, py = H / 2) {
  return `translate(${px}px, ${py}px) scale(${z}) translate(${-x}px, ${-y}px)`;
}

function camTransform(t: number) {
  const c = clampCam(camAt(t));
  return transform(c.z, c.x, c.y);
}

// The fly from the overview into checkout: both layers keep checkout on the
// same screen point while the zoom grows.
function fly(t: number) {
  const k = ease(Math.min(Math.max((t - FLY_START) / (FLY_END - FLY_START), 0), 1));
  const end = clampCam(CAMERA[0]);
  // Where checkout's middle ends on screen once the close camera holds.
  const endPx = W / 2 + end.z * (CHECKOUT_CLOSE.x - end.x);
  const endPy = H / 2 + end.z * (CHECKOUT_CLOSE.y - end.y);
  const px = CHECKOUT_OVERVIEW.x + (endPx - CHECKOUT_OVERVIEW.x) * k;
  const py = CHECKOUT_OVERVIEW.y + (endPy - CHECKOUT_OVERVIEW.y) * k;
  const ratio = CHECKOUT_CLOSE.w / CHECKOUT_OVERVIEW.w;
  const zClose0 = 1 / ratio;
  const zClose = zClose0 * Math.pow(end.z / zClose0, k);
  return {
    k,
    overview: transform(zClose * ratio, CHECKOUT_OVERVIEW.x, CHECKOUT_OVERVIEW.y, px, py),
    close: transform(zClose, CHECKOUT_CLOSE.x, CHECKOUT_CLOSE.y, px, py),
  };
}

const VIDEO: Record<string, string> = {
  a: staticFile("footage/a.mp4"),
  c: staticFile("footage/c.mp4"),
  d: staticFile("footage/d.mp4"),
};

const Layer: React.FC<{ index: number; t: number }> = ({ index, t }) => {
  const p = PLACED[index];
  const local = t - p.start;
  let opacity = 1;
  if (p.fade && local < p.fade) opacity = ease(Math.max(local, 0) / p.fade);
  let tf = camTransform(t);
  // The video opens on the overview, as it ends: the camera holds still.
  if (index === 0 && t < FLY_START) tf = transform(1, W / 2, H / 2);
  if (index === 0 && t >= FLY_START) {
    const f = fly(t);
    tf = f.overview;
    opacity = 1 - interpolate(f.k, [0.25, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  if (index === 1 && t < FLY_END) {
    const f = fly(t);
    tf = f.close;
    opacity = interpolate(f.k, [0.25, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  return (
    <AbsoluteFill style={{ opacity }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: tf }}>
        <OffthreadVideo
          src={VIDEO[p.src]}
          muted
          trimBefore={Math.round(p.from * FPS)}
          playbackRate={p.rate}
          style={{ width: W, height: H, objectFit: "cover", display: "block" }}
        />
      </div>
    </AbsoluteFill>
  );
};

function pointerAt(t: number) {
  if (t <= POINTER[0].t) return { ...POINTER[0], o: 0 };
  for (let i = 1; i < POINTER.length; i++) {
    const a = POINTER[i - 1];
    const b = POINTER[i];
    if (t <= b.t) {
      const k = ease((t - a.t) / (b.t - a.t));
      // A slight arc, like a hand moving the mouse.
      const arc = Math.sin(Math.PI * k) * Math.min(40, Math.hypot(b.x - a.x, b.y - a.y) * 0.08);
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return {
        x: a.x + (b.x - a.x) * k + (-(b.y - a.y) / len) * arc,
        y: a.y + (b.y - a.y) * k + ((b.x - a.x) / len) * arc,
        o: a.o + (b.o - a.o) * k,
      };
    }
  }
  return { ...POINTER[POINTER.length - 1], o: 0 };
}

const Pointer: React.FC<{ t: number }> = ({ t }) => {
  const p = pointerAt(t);
  if (p.o <= 0.001) return null;
  let press = 1;
  const rings: React.ReactNode[] = [];
  for (const c of CLICKS) {
    const d = t - c;
    if (d > -0.12 && d < 0.12) press = 1 - 0.14 * Math.cos((d / 0.12) * (Math.PI / 2));
    if (d >= 0 && d < 0.5) {
      const k = d / 0.5;
      rings.push(
        <div
          key={c}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: 0,
            height: 0,
            borderRadius: "50%",
            boxShadow: `0 0 0 ${2 + 26 * Easing.out(Easing.cubic)(k)}px rgba(90,146,242,${0.35 * (1 - k)})`,
          }}
        />,
      );
    }
  }
  return (
    <>
      {rings}
      <svg
        width={22}
        height={32}
        viewBox="0 0 22 32"
        style={{
          position: "absolute",
          left: p.x - 2,
          top: p.y - 2,
          opacity: p.o,
          transform: `scale(${press})`,
          transformOrigin: "2px 2px",
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))",
        }}
      >
        <path
          d="M2 2 L2 25 L7.6 19.8 L11.4 28.4 L15.2 26.8 L11.5 18.4 L19 18.4 Z"
          fill="#111"
          stroke="#fff"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </svg>
    </>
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
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: camTransform(t) }}>
          <Pointer t={t} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
