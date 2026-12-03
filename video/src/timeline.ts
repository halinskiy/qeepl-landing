// The edit: which piece of which take plays when, how fast, and where the
// camera and the pointer are. Times are seconds.
//
// Takes (recorded on a test copy of Qeepl, window capture, 2880x1740):
//   a: checkout close up (A), docking api to it (B), camera to the empty cell
//   c: a task note docks under api, a task is checked, the next one spins (C)
//   d: five agents get work, the camera pulls out to every window (D)
// The video starts and ends on the overview, so the loop has no seam.

export const FPS = 30;
export const W = 1600;
export const H = 976;

export type Src = "a" | "c" | "d";

export type Segment = {
  src: Src;
  from: number; // source seconds
  to: number;
  rate: number;
  fade?: number; // crossfade into this segment, seconds, overlapping the previous one
};

export const SEGMENTS: Segment[] = [
  { src: "d", from: 11.5, to: 14.2, rate: 1 }, // overview, then the fly into checkout
  { src: "a", from: 4.2, to: 9.25, rate: 1.25, fade: 0.7 }, // typing the task
  { src: "a", from: 9.25, to: 19.9, rate: 4 }, // Claude works
  { src: "a", from: 19.9, to: 21.2, rate: 1 }, // Done in 10s
  { src: "a", from: 21.2, to: 24.3, rate: 1.8 }, // camera to checkout + api
  { src: "a", from: 24.3, to: 26.4, rate: 1 }, // dock, link, toast
  { src: "a", from: 26.4, to: 29.4, rate: 2 }, // camera to the empty cell
  { src: "c", from: 2.6, to: 6.9, rate: 1, fade: 0.4 }, // note appears and docks, task checked
  { src: "c", from: 6.9, to: 8.6, rate: 1 }, // next task spins
  { src: "c", from: 8.6, to: 13.9, rate: 3 },
  { src: "c", from: 13.9, to: 15.4, rate: 1 }, // done, Done 2
  { src: "d", from: 4.9, to: 7.6, rate: 1.2, fade: 0.35 }, // agents get work
  // 7.6-9.2 cut: Qeepl pulls its camera out with a cross-dissolve (a double
  // exposure in the frame) and an idle hover hint flashes at the top edge.
  // The edit cuts to the overview instead and zooms out of it (PULL_OUT).
  { src: "d", from: 9.2, to: 11.5, rate: 1 }, // overview; loops into segment 0
];

export type Placed = Segment & { start: number; dur: number };

export const PLACED: Placed[] = (() => {
  const out: Placed[] = [];
  let t = 0;
  for (const s of SEGMENTS) {
    const start = out.length === 0 ? 0 : t - (s.fade ?? 0);
    const dur = (s.to - s.from) / s.rate;
    out.push({ ...s, start, dur });
    t = start + dur;
  }
  return out;
})();

export const DURATION = PLACED[PLACED.length - 1].start + PLACED[PLACED.length - 1].dur;
export const DURATION_FRAMES = Math.round(DURATION * FPS);

/** Composition time of a moment in a take. */
export function T(src: Src, at: number): number {
  for (const p of PLACED) {
    if (p.src === src && at >= p.from - 1e-6 && at <= p.to + 1e-6) {
      return p.start + (at - p.from) / p.rate;
    }
  }
  throw new Error(`no segment shows ${src} at ${at}`);
}

// The fly from the overview into checkout (segment 0 into segment 1).
export const FLY_START = PLACED[1].start;
export const FLY_END = PLACED[0].start + PLACED[0].dur;

// Checkout in the overview (take d) and in the close take (a), frame pixels.
export const CHECKOUT_OVERVIEW = { x: 610, y: 483, w: 370 };
export const CHECKOUT_CLOSE = { x: 800, y: 488, w: 850 };

export type Cam = { t: number; z: number; x: number; y: number };

// The cut from the close take d to its overview: in d the overview is the close
// frame scaled by 0.563 (both dock knobs and the note title line up). At z 1/0.563
// around this point the overview frame matches the last close frame, then the
// camera zooms out.
const CUT = T("d", 7.6);
export const PULL_OUT = { t: CUT, z: 1 / 0.563, x: 540.5 + 0.563 * 800, y: 345.3 + 0.563 * 488 };

// Camera after the fly: zoom and the frame point that sits in the middle.
export const CAMERA: Cam[] = [
  { t: FLY_END, z: 1.5, x: 800, y: 600 },
  { t: T("a", 9.4), z: 1.5, x: 800, y: 600 },
  { t: T("a", 10.6), z: 1.4, x: 800, y: 470 },
  { t: T("a", 21.2), z: 1.4, x: 800, y: 470 },
  { t: T("a", 23.6), z: 1.2, x: 800, y: 420 },
  { t: T("a", 26.6), z: 1.2, x: 800, y: 420 },
  { t: T("a", 28.8), z: 1.0, x: 800, y: 488 },
  { t: T("c", 3.0), z: 1.0, x: 800, y: 488 },
  { t: T("c", 4.2), z: 1.35, x: 800, y: 600 },
  { t: T("d", 5.6), z: 1.35, x: 800, y: 600 },
  { t: T("d", 7.4), z: 1.0, x: 800, y: 488 },
  { t: CUT, z: 1.0, x: 800, y: 488 },
  PULL_OUT,
  { t: CUT + 0.8, z: 1.0, x: 800, y: 488 },
  { t: DURATION, z: 1.0, x: 800, y: 488 },
];

export type Point = { t: number; x: number; y: number; o: number };

// The pointer, in frame pixels before the camera. Only where a person acts:
// the click that docks api to checkout and the click that checks a task.
export const POINTER: Point[] = [
  { t: T("a", 21.6), x: 1180, y: 780, o: 0 },
  { t: T("a", 22.3), x: 1120, y: 720, o: 1 },
  { t: T("a", 24.35), x: 800, y: 470, o: 1 },
  { t: T("a", 25.6), x: 930, y: 600, o: 1 },
  { t: T("c", 5.1), x: 930, y: 600, o: 1 },
  { t: T("c", 6.35), x: 494, y: 588, o: 1 },
  { t: T("c", 7.7), x: 700, y: 770, o: 1 },
  { t: T("d", 5.3), x: 700, y: 770, o: 1 },
  { t: T("d", 6.0), x: 700, y: 770, o: 0 },
];

export const CLICKS: number[] = [T("a", 24.52), T("c", 6.5)];
