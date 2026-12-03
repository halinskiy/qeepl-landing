// The edit: which piece of which take plays when, how fast, and where the
// camera looks. Times are seconds.
//
// Takes: a test copy of Qeepl on a MacBook Air, its window captured alone
// (2880x1740) over the standard wallpaper, the pointer real (every move,
// hover and click went through the window server, so Qeepl drew its own
// hovers). Proxies at 30 fps in public/footage/v2.
//   t1  a plus at the edge, Terminal, the Claude preset; a task for Claude
//   t2  the knob on the seam links two Claudes; a note under one, docked
//   t3  Claude plans in the note: tasks, spinner, progress, checks, a poll
//   t3b the person answers the poll on the card; Claude commits
//   t9  Claude opens a terminal and a note itself, through MCP
//   t5  a terminal dragged to another cell, put to sleep, woken
//   t7  light terminals and notes: the hover over a task and its cross
//   t8  light: zoom out over everything, a double click flies to a window

export const FPS = 30;
export const W = 1920;
export const H = 1160;
export const SRC_W = 2880;
export const SRC_H = 1740;

export type Src = "t1" | "t2" | "t3" | "t3b" | "t5" | "t7" | "t8" | "t9";

export type Segment = {
  src: Src;
  from: number; // source seconds
  to: number;
  rate: number;
  fade?: number; // crossfade into this segment, seconds
  chapter?: string; // a chapter starts here
};

export const SEGMENTS: Segment[] = [
  { src: "t1", from: 0.0, to: 2.5, rate: 1.5, chapter: "New terminal" },
  { src: "t1", from: 2.5, to: 16.5, rate: 1 },
  { src: "t1", from: 16.5, to: 22.8, rate: 1.3, chapter: "Give a task" },
  { src: "t1", from: 22.8, to: 34.6, rate: 5 },
  { src: "t1", from: 34.6, to: 38.5, rate: 1 },
  { src: "t2", from: 0.0, to: 3.0, rate: 1.5, fade: 0.5, chapter: "Link agents" },
  { src: "t2", from: 3.0, to: 8.5, rate: 1 },
  { src: "t2", from: 8.5, to: 13.0, rate: 1, chapter: "Dock a note" },
  { src: "t2", from: 13.0, to: 17.0, rate: 1.2 },
  { src: "t2", from: 17.0, to: 20.3, rate: 1.6 },
  { src: "t2", from: 20.3, to: 24.6, rate: 1 },
  { src: "t3", from: 0.0, to: 2.6, rate: 1, fade: 0.5, chapter: "Agent plans" },
  { src: "t3", from: 2.6, to: 8.2, rate: 1.4 },
  { src: "t3", from: 8.2, to: 18.5, rate: 4 },
  { src: "t3", from: 18.5, to: 30.0, rate: 1.3 },
  { src: "t3", from: 30.0, to: 38.0, rate: 2.5 },
  { src: "t3", from: 38.0, to: 44.0, rate: 1 },
  { src: "t3b", from: 0.2, to: 11.0, rate: 1, chapter: "Answer a poll" },
  { src: "t3b", from: 11.0, to: 29.5, rate: 6 },
  { src: "t3b", from: 29.5, to: 31.6, rate: 1 },
  { src: "t3b", from: 56.4, to: 60.4, rate: 1, fade: 0.4 },
  { src: "t9", from: 0.0, to: 2.6, rate: 1, fade: 0.5, chapter: "Agents arrange" },
  { src: "t9", from: 2.6, to: 9.6, rate: 1.6 },
  { src: "t9", from: 9.6, to: 20.6, rate: 5 },
  { src: "t9", from: 20.6, to: 28.0, rate: 1 },
  { src: "t5", from: 0.0, to: 3.4, rate: 1.4, fade: 0.5, chapter: "Move and sleep" },
  { src: "t5", from: 3.4, to: 19.6, rate: 1 },
  { src: "t7", from: 0.4, to: 5.7, rate: 1, fade: 0.5, chapter: "Light mode" },
  { src: "t8", from: 0.6, to: 3.0, rate: 1, fade: 0.4, chapter: "Whole canvas" },
  { src: "t8", from: 3.0, to: 10.0, rate: 2 },
  { src: "t8", from: 10.0, to: 16.4, rate: 1 },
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

export const CHAPTERS = PLACED.filter((p) => p.chapter).map((p) => ({
  title: p.chapter as string,
  start: Math.round(p.start * 100) / 100,
}));

/** Camera: z = 1 shows the whole recording; x, y = its centre in source px. */
export type Cam = { at: number; z: number; x: number; y: number };

const C = (at: number, z: number, x: number, y: number): Cam => ({ at, z, x, y });
const MID = { x: SRC_W / 2, y: SRC_H / 2 };

// Keyframes per take, on the take's own clock. Between two keyframes the
// camera eases; two equal ones hold it. The camera goes where the pointer
// works: the plus, the seam, a task row, the card.
export const CAMERA: Record<Src, Cam[]> = {
  t1: [
    C(0, 1, MID.x, MID.y),
    C(2.4, 1, MID.x, MID.y),
    C(5.0, 1.8, 2060, 880), // the plus in the free cell
    C(7.5, 1.8, 2120, 920), // Terminal on the card
    C(8.3, 1.3, 1440, 760), // Qeepl flies to the new window
    C(9.2, 1.6, 1440, 680), // the preset list
    C(11.6, 1.6, 1440, 680),
    C(12.6, 1.4, 1440, 760),
    C(14.8, 1.4, 1440, 760),
    C(16.2, 1, MID.x, MID.y), // back to both
    C(17.4, 1, MID.x, MID.y),
    C(19.3, 1.8, 820, 790), // A's prompt
    C(22.8, 1.8, 820, 790),
    C(25.0, 1.45, 900, 870), // Claude works
    C(34.2, 1.45, 900, 870),
    C(35.6, 1.15, 1440, 870), // done: the red frame and the check
    C(38.5, 1.15, 1440, 870),
  ],
  t2: [
    C(0, 1.1, MID.x, 760),
    C(2.6, 1.1, MID.x, 760),
    C(4.4, 2.1, 1430, 520), // the seam: the knob shows, then a click fills it
    C(5.8, 2.1, 1430, 520),
    C(6.6, 1.35, 1440, 650), // the toast at the top
    C(8.4, 1.35, 1440, 650),
    C(10.2, 1.8, 900, 1257), // the plus under A, then Note
    C(11.6, 1.8, 900, 1257),
    C(12.4, 1.2, MID.x, 820), // Qeepl flies to the note
    C(13.4, 1.5, 1440, 760), // New note
    C(16.6, 1.5, 1440, 760),
    C(18.0, 1.25, 1440, 700),
    C(20.6, 1.8, 1440, 483), // the seam between A and the note
    C(22.0, 1.8, 1440, 483),
    C(23.0, 1.55, 1440, 560),
    C(24.6, 1.55, 1440, 560),
  ],
  t3: [
    C(0, 1.05, MID.x, MID.y),
    C(2.4, 1.8, 1440, 640), // A's prompt
    C(17.0, 1.8, 1440, 640), // Claude thinks
    C(19.6, 1.8, 1440, 1190), // the note: tasks, spinner, progress, checks
    C(37.6, 1.8, 1440, 1190),
    C(40.2, 1, MID.x, MID.y), // the poll: the toast and the card
    C(42.0, 1, MID.x, MID.y),
    C(44.0, 1.35, 1100, 1100),
  ],
  t3b: [
    C(0, 1.35, 1100, 1100),
    C(2.6, 2.1, 1380, 1060), // the person's task: the row tints, a cross
    C(6.4, 2.1, 1380, 1060),
    C(8.6, 1.8, 760, 1257), // the card, bottom left
    C(10.0, 1.8, 760, 1257),
    C(11.6, 1.6, 1440, 1150), // the note takes the answer
    C(29.0, 1.6, 1440, 1150),
    C(31.6, 1.6, 1440, 1150),
    C(56.4, 1.7, 1440, 560), // Claude's answer: committed
    C(60.4, 1.7, 1440, 560),
  ],
  t9: [
    C(0, 1.3, 1100, 700),
    C(2.5, 2.0, 900, 500), // the second Claude's prompt
    C(9.6, 2.0, 900, 500),
    C(12.0, 1.15, MID.x, MID.y),
    C(24.0, 1.15, MID.x, MID.y), // a terminal and a note appear
    C(25.6, 1.8, 980, 560), // what Claude says it did
    C(28.0, 1.8, 980, 560),
  ],
  t5: [
    C(0, 1.2, 1600, 900),
    C(3.4, 1.2, 1700, 900),
    C(4.6, 1.6, 2250, 920), // the title bar
    C(5.0, 1.6, 2250, 920),
    C(6.8, 1.3, 800, 1000), // dragged across, dropped in the free cell
    C(8.0, 1.3, 800, 1000),
    C(9.6, 1.8, 700, 1257), // the window's card: Lock Window
    C(12.2, 1.8, 700, 1257),
    C(13.4, 1.3, 900, 1080), // asleep: pale, clicks go through
    C(19.6, 1.3, 900, 1080),
  ],
  t7: [
    C(0, 1.4, 1440, 760),
    C(2.8, 1.9, 1250, 760), // a task's hover and its cross
    C(5.7, 1.9, 1250, 760),
  ],
  t8: [
    C(0, 1.2, 1440, 820),
    C(1.6, 1, MID.x, MID.y), // zoomed out: every window, the minimap
    C(16.4, 1, MID.x, MID.y),
  ],
};
