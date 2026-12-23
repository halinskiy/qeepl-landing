// Builds src/trace.json: where the real pointer was during each take.
//
// The takes (qa.noindex/tour3/<take>.mov) are recorded without the cursor.
// The puppet that moved the real pointer (CGEvent, through the window
// server, so Qeepl drew its own hovers) logged every position to
// trace.log as "epoch x y kind" in screen points; each take log says
// "first frame at epoch E". The edit draws the standard macOS arrow at
// these positions, nothing else: no click rings, no flashes.
//
// Screen points to frame pixels: the copy's window is (0, 30, 1440, 870)
// on the Air's screen, the frame is 1920x1160, so (x, y - 30) * 4/3.
//
// node tools/trace.mjs [dir]   (default ../qa.noindex/tour3)

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const dir = process.argv[2] ?? path.resolve(import.meta.dirname, "../../qa.noindex/tour3");
const TAKES = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"];
const K = 1920 / 1440;

const trace = fs
  .readFileSync(path.join(dir, "trace.log"), "utf8")
  .trim()
  .split("\n")
  .map((l) => l.split(/\s+/))
  .map(([t, x, y, kind]) => ({ t: Number(t), x: Number(x), y: Number(y), kind }));

const out = {};
for (const take of TAKES) {
  const log = fs.readFileSync(path.join(dir, `${take}.log`), "utf8");
  const m = log.match(/first frame at epoch ([0-9.]+)/);
  if (!m) throw new Error(`${take}: no first frame epoch`);
  const e0 = Number(m[1]);
  const before = trace.filter((e) => e.t < e0).at(-1);
  const dur = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(dir, `${take}.mov`)])
      .toString()
      .trim(),
  );
  const during = trace.filter((e) => e.t >= e0 && e.t <= e0 + dur);
  const points = [];
  if (before) points.push([0, before.x, before.y]);
  let last = null;
  for (const e of during) {
    const p = [Number((e.t - e0).toFixed(3)), e.x, e.y];
    // Same place again adds nothing; keep presses for timing.
    if (last && last[1] === p[1] && last[2] === p[2] && e.kind === "move") continue;
    points.push(p);
    last = p;
  }
  out[take] = points.map(([t, x, y]) => [t, Math.round(x * K * 10) / 10, Math.round((y - 30) * K * 10) / 10]);
}

const file = path.resolve(import.meta.dirname, "../src/trace.json");
fs.writeFileSync(file, JSON.stringify(out));
console.log(file, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
