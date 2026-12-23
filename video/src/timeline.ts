// The edit: one scene per feature, each a single take with a still frame.
// Times are seconds on the take's own clock.
//
// Takes (qa.noindex/tour3, 24.12.2026): a test copy of Qeepl on a MacBook
// Air, its window captured alone (2880x1740) over a macOS wallpaper, the
// demo shop in /tmp/shop and real Claude Code. Qeepl itself framed every
// take (its camera, before the take started), so the edit never pans or
// zooms: what moves is Qeepl. The real pointer did every click through
// the window server; the takes carry no cursor, the edit draws the macOS
// arrow where the pointer really was (src/trace.json, tools/trace.mjs).
// Proxies at 30 fps, 1920x1160, in public/footage/v3.
//
// Speed: 1x while the pointer moves or Qeepl animates; quiet waits
// between steps run faster without a mark; an agent at work runs faster
// with the "N×" chip on the caption (`chip`).

export const FPS = 30;
export const W = 1920;
export const H = 1160;
/** Crossfade between scenes, seconds. */
export const FADE = 0.4;

export type Take = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "s8" | "s9" | "s10";

export type Seg = {
  from: number;
  to: number;
  rate: number;
  /** Show the speed on the caption: an agent works faster than real time. */
  chip?: boolean;
};

export type Scene = {
  take: Take;
  /** Short name for the chapter row under the video (copy.json hero.chapters). */
  chapter: string;
  title: string;
  line: string;
  /** Caption corner: bottom left; top left or bottom right where that corner is busy. */
  pos: "bl" | "tl" | "br";
  /** Draw the pointer (s1 has none: the jobs go in by IPC). */
  cursor: boolean;
  segs: Seg[];
};

export const SCENES: Scene[] = [
  {
    take: "s1",
    chapter: "Every agent",
    title: "Every agent in sight",
    line: "Seven agents at work on one canvas.",
    pos: "br",
    cursor: false,
    segs: [
      { from: 0, to: 1.8, rate: 1 },
      { from: 1.8, to: 21.8, rate: 2.5, chip: true },
    ],
  },
  {
    take: "s2",
    chapter: "New terminal",
    title: "A terminal anywhere",
    line: "Hold Option over a free cell, click the plus, pick Claude.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 2.6, to: 11.4, rate: 1 },
      { from: 11.4, to: 12.8, rate: 3 },
      { from: 12.8, to: 17.2, rate: 1 },
    ],
  },
  {
    take: "s3",
    chapter: "Give a task",
    title: "Give it a task",
    line: "Claude works beside your tests. They rerun as it edits.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 1.5, to: 4.9, rate: 1 },
      { from: 4.9, to: 7.3, rate: 1.6 },
      { from: 7.3, to: 10.2, rate: 1 },
      { from: 10.2, to: 18.9, rate: 3, chip: true },
      { from: 18.9, to: 22.3, rate: 1 },
    ],
  },
  {
    take: "s4",
    chapter: "Dock a note",
    title: "Dock a note",
    line: "Open a note beside it and click the link to dock them.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 2.5, to: 11.2, rate: 1 },
      { from: 11.2, to: 12.7, rate: 3 },
      { from: 12.7, to: 21.0, rate: 1 },
    ],
  },
  {
    take: "s5",
    chapter: "Agent plans",
    title: "It plans in the note",
    line: "Tasks appear, spin while it works and move to Done.",
    pos: "tl",
    cursor: true,
    segs: [
      { from: 2.5, to: 5.6, rate: 1 },
      { from: 5.6, to: 7.8, rate: 2 },
      { from: 7.8, to: 13.2, rate: 1.5 },
      { from: 13.2, to: 16.6, rate: 3, chip: true },
      { from: 16.6, to: 24.6, rate: 2, chip: true },
      { from: 24.6, to: 28.8, rate: 1 },
    ],
  },
  {
    take: "s6",
    chapter: "Answer a poll",
    title: "Answer in one click",
    line: "Its question waits on a card. Pick an answer and it goes on.",
    pos: "tl",
    cursor: true,
    segs: [
      { from: 2.7, to: 7.2, rate: 1 },
      { from: 7.2, to: 9.5, rate: 1.5 },
      { from: 9.5, to: 38.0, rate: 6, chip: true },
      { from: 38.0, to: 41.8, rate: 1 },
    ],
  },
  {
    take: "s7",
    chapter: "Agents arrange",
    title: "Agents arrange the canvas",
    line: "Claude opens a terminal under itself and runs the build.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 2.5, to: 5.6, rate: 1 },
      { from: 5.6, to: 7.8, rate: 2 },
      { from: 7.8, to: 10.6, rate: 1 },
      { from: 10.6, to: 14.9, rate: 3, chip: true },
      { from: 14.9, to: 16.0, rate: 1 },
      { from: 16.0, to: 17.1, rate: 2.5 },
      { from: 17.1, to: 20.6, rate: 1 },
      { from: 20.6, to: 30.0, rate: 4, chip: true },
      { from: 30.0, to: 33.0, rate: 1 },
    ],
  },
  {
    take: "s8",
    chapter: "Sleep and wake",
    title: "Sleep and wake",
    line: "Lock a window to put it to sleep. A right click wakes it.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 2.5, to: 11.4, rate: 1 },
      { from: 11.4, to: 15.1, rate: 3 },
      { from: 15.1, to: 19.6, rate: 1 },
    ],
  },
  {
    take: "s10",
    chapter: "Drag a window",
    title: "Drag to any cell",
    line: "Pick a window up by its title and drop it in a free cell.",
    pos: "bl",
    cursor: true,
    segs: [{ from: 2.6, to: 12.4, rate: 1 }],
  },
  {
    take: "s9",
    chapter: "Zoom out",
    title: "Zoom out, fly in",
    line: "See every window at once. A double click flies you in.",
    pos: "bl",
    cursor: true,
    segs: [
      { from: 1.0, to: 3.4, rate: 1 },
      { from: 3.4, to: 6.2, rate: 1.5 },
      { from: 6.2, to: 11.0, rate: 1 },
      { from: 11.0, to: 12.6, rate: 3 },
      { from: 12.6, to: 15.5, rate: 1 },
    ],
  },
];

export type Placed = Seg & {
  scene: number;
  take: Take;
  /** Start on the edit's clock, seconds. */
  start: number;
  /** Length on the edit's clock, seconds. */
  dur: number;
  /** Crossfade into this piece, seconds (the first piece of every scene but the first). */
  fade: number;
};

export type Span = { start: number; end: number };

function place() {
  const placed: Placed[] = [];
  const spans: Span[] = [];
  let t = 0;
  SCENES.forEach((scene, i) => {
    const sceneStart = i === 0 ? 0 : t - FADE;
    let s = sceneStart;
    scene.segs.forEach((seg, j) => {
      const dur = (seg.to - seg.from) / seg.rate;
      placed.push({ ...seg, scene: i, take: scene.take, start: s, dur, fade: i > 0 && j === 0 ? FADE : 0 });
      s += dur;
    });
    spans.push({ start: sceneStart, end: s });
    t = s;
  });
  return { placed, spans, total: t };
}

const built = place();
export const PLACED = built.placed;
export const SPANS = built.spans;
export const DURATION = built.total;
export const DURATION_FRAMES = Math.ceil(DURATION * FPS);

/** Chapters for copy.json → hero.chapters (seconds of hero.mp4). */
export const CHAPTERS = SCENES.map((s, i) => ({
  title: s.chapter,
  at: Math.round((i === 0 ? 0 : SPANS[i].start + FADE / 2) * 10) / 10,
}));
