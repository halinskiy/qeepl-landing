// Adapted from Qeepl assets/intro, "Through the icon" (V3).
(function enter(){
const cv=document.querySelector('#intro'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(reduced.matches||location.hash||new URLSearchParams(location.search).get('debug')==='rings')return;
if(document.hidden){
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&scrollY===0)enter();
  },{once:true});
  return;
}
try{
  if(localStorage.getItem('qeepl-intro'))return;

}catch{return}
const ctx=cv.getContext('2d'), style=getComputedStyle(document.documentElement);
const token=name=>style.getPropertyValue('--'+name).trim(), FACE=token('font');
const TINT=token('white'), BG2=token('intro-bg');
const W=innerWidth,H=innerHeight,U=Math.min(W,H),dpr=devicePixelRatio;
cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
ctx.scale(cv.width/W,cv.height/H);
const R3C={DC:1.6,DF:1};
function pal(){
  const rim=atlas(TINT),mid=atlas(token('dim')),dim=atlas(token('rail'));
  return {rim,mid,dim,grain:atlas(token('particle')),hi:rim,flash:rim};
}
const TAU = Math.PI * 2, D = 5, GAP = 0.7;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ss = (a, b, x) => { const k = prog(x, a, b); return k * k * (3 - 2 * k); };
const eio = k => k < .5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2;
const eo3 = k => 1 - (1 - k) ** 3;
const eo5 = k => 1 - (1 - k) ** 5;
const back = k => { const c = 1.6; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const SQN = 5;
const sqR = th => .5 / Math.pow(Math.abs(Math.cos(th)) ** SQN + Math.abs(Math.sin(th)) ** SQN, 1 / SQN);
const sq = th => { const r = sqR(th); return [Math.cos(th) * r, Math.sin(th) * r]; };
const inSq = (x, y, h) => (Math.abs(x) / h) ** SQN + (Math.abs(y) / h) ** SQN <= 1;

// ---------- glyphs ----------
const CODE = '{}()[]<>;:=+-*/%&|!?#$@_.,~^0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const EXTRA = '·•─│╭╮╰╯━░▒▓█▉';
const ALL = [...(CODE + EXTRA)];
const IDX = {}; ALL.forEach((c, i) => IDX[c] = i);
const NC = CODE.length;
const atlases = new Map();
function atlas(color) {
  let a = atlases.get(color);
  if (a) return a;
  const cell = Math.round(48*dpr), cols = 16, rows = Math.ceil(ALL.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * cell; c.height = rows * cell;
  const x = c.getContext('2d');
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `500 ${34*cell/48}px ${FACE}`;
  ALL.forEach((ch, i) => x.fillText(ch, (i % cols) * cell + cell / 2, ((i / cols) | 0) * cell + cell / 2 + cell / 48));
  a = { img: c, cell, cols, color };
  atlases.set(color, a);
  return a;
}
function g(a, i, x, y, s, al) {
  if (al <= .004 || s < .5) return;
  ctx.globalAlpha = al > 1 ? 1 : al;
  const c = a.cell;
  ctx.drawImage(a.img, (i % a.cols) * c, ((i / a.cols) | 0) * c, c, c, x - s * .5, y - s * .5, s, s);
}
const gc = (a, ch, x, y, s, al) => g(a, IDX[ch] ?? 0, x, y, s, al);
const codeChar = (seed, t, rate) => ((seed * NC + Math.floor(t * rate)) % NC + NC) % NC | 0;

// ---------- shapes (sampled once) ----------
function sample(w, h, draw, step, jit = .6) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data, out = [];
  let n = 0;
  for (let y = 0; y < h; y += step) for (let X = 0; X < w; X += step) {
    if (d[(y * w + X) * 4 + 3] > 127) { n++; out.push([X - w / 2 + (rnd(n, 1) - .5) * step * jit, y - h / 2 + (rnd(n, 2) - .5) * step * jit]); }
  }
  return out;
}
function promptStroke(x, cx, cy, S, lw) {
  x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(cx - S * .22, cy - S * .15); x.lineTo(cx - S * .04, cy + 0); x.lineTo(cx - S * .22, cy + S * .15); x.stroke();
  x.beginPath(); x.moveTo(cx + S * .02, cy + S * .15); x.lineTo(cx + S * .22, cy + S * .15); x.stroke();
}
const SH = {};
function buildShapes() {
  // prompt, icon units (icon size = 1)
  SH.prompt = sample(400, 400, (x, w, h) => { x.strokeStyle = TINT; promptStroke(x, w / 2, h / 2, 400, 26); }, 5).map(([a, b]) => [a / 400, b / 400]);
}

// ---------- 3D ----------
let PX = 0, PY = 0, PK = 0, PZ = 0;
function proj(x, y, z, r, dist, f, cx, cy) {
  const X = x * r.cy - z * r.sy; let Z = x * r.sy + z * r.cy;
  const Y = y * r.cp - Z * r.sp; Z = y * r.sp + Z * r.cp;
  const k = f / (Z + dist);
  PX = cx + X * k; PY = cy + Y * k; PK = k; PZ = Z;
}
const rot = (yaw, pitch) => ({ cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch) });

// ---------- shared drawing ----------
// IntroScene.frame projects the destination behind the flying glyphs.
// Here the destination is the live page underneath the canvas.
function backdrop(t,cm){
  const depth=R3.ZC+R3C.DC-cm.zc;
  const fog=t>R3.TL?ss(R3C.DC+.6,R3C.DF,depth):0;
  ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
  ctx.globalAlpha=1-fog*.54;ctx.fillStyle=BG2;ctx.fillRect(0,0,W,H);
  if(fog>0)scatter(fog);
  ctx.globalAlpha=1;
}
// The tile of the icon: rim, extrusion, face, prompt. Each glyph knows when it lands (t0, dur, in build time).
function tileParts() {
  if (SH.tile) return SH.tile;
  const P = [];
  const mk = (x, y, z, part, t0, dur) => { const s = P.length + 1; P.push({ x, y, z, part, t0, dur, th: Math.atan2(y, x), rho: Math.hypot(x, y), R: .78 + rnd(s, 3) * .55, a0: rnd(s, 4) * TAU, w: .7 + rnd(s, 5) * .7, y0: (rnd(s, 6) - .5) * .32, arc: rnd(s, 7) - .5, ci: rnd(s, 8), cs: .5 + rnd(s, 9) }); };
  const N = 440, zf = -.075, zb = .075;
  for (let i = 0; i < N; i++) {
    const [x, y] = sq(i / N * TAU - Math.PI * .75);
    for (const ins of [0, .022]) { const q = P.length + 1; mk(x * (1 - ins * 2), y * (1 - ins * 2), zf, 0, .25 + i / N * 1.05 + rnd(q, 1) * .15, .65 + rnd(q, 2) * .45); }
  }
  for (let L = 1; L <= 5; L++) for (let i = 0; i < N; i += 2) {
    const [x, y] = sq(i / N * TAU), q = P.length + 1;
    mk(x, y, zf + (zb - zf) * L / 5, 1, .85 + L * .2 + rnd(q, 1) * .35, .8 + rnd(q, 2) * .4);
  }
  for (let y = -.46; y <= .46; y += .03) for (let x = -.46; x <= .46; x += .03) {
    const q = P.length + 7001, jx = x + (rnd(q, 1) - .5) * .012, jy = y + (rnd(q, 2) - .5) * .012;
    if (inSq(jx, jy, .465)) mk(jx, jy, zf + .003, 2, 1.6 + Math.hypot(jx, jy) * 1.6 + rnd(q, 3) * .3, .8);
  }
  for (const [x, y] of SH.prompt) { const q = P.length + 1; mk(x, y, zf - .014, 3, 2.35 + (x + .25) * 1.6 + rnd(q, 1) * .2, .65 + rnd(q, 2) * .3); }
  SH.tile = P;
  return P;
}
const PS = [1, .9, .85, 1.2], PA = [.95, .55, .3, 1];
// One glyph of the tile: flying (k < 1) or landed, with the white flash right after it lands.
function tileGlyph(A, p, k, tau, t, x, y, z, cm, al, fa, ink) {
  proj(x, y, z, cm.r, cm.dist, cm.f, cm.cx, cm.cy);
  if (PZ + cm.dist < .15) return;
  const s = Math.min(U * .05, .0362 * PS[p.part] * PK);
  const ci = codeChar(p.ci, t, k < 1 ? 14 * p.cs : 1.2 * p.cs);
  if (k < 1) { g(ink ? A.ink : p.part === 3 ? A.hi : A.rim, ci, PX, PY, s, al * (fa + .55 * k)); return; }
  const set = ink ? [A.ink, A.inkMid, A.inkDim, A.ink] : [A.rim, A.mid, A.dim, A.hi];
  g(set[p.part], ci, PX, PY, s, al * PA[p.part] * (.8 + .2 * Math.sin(t * 3 + p.a0)));
  const fl = 1 - prog(tau, p.t0 + p.dur, p.t0 + p.dur + .3);
  if (fl > 0 && !ink) g(A.flash, ci, PX, PY, s * 1.05, al * fl * .8);
}

// The grain torus of the microscope; every ~2.5th grain carries one glyph of the tile, paired by angle.
const TR = .3, Tr = .13, LX = -.45, LY = -.75, LZ = -.48;
function grains() {
  if (SH.gr) return SH.gr;
  const P = tileParts(), G = [];
  for (let i = 0; i < 8200; i++) {
    const u = rnd(i, 1) * TAU, v = rnd(i, 2) * TAU;
    const d = .011 * (Math.sin(7 * u + 3 * v) + Math.sin(13 * u - 5 * v + 1.3) + .6 * Math.sin(29 * u + v * 2));
    G.push({ u, v, d, s: .55 + rnd(i, 3) * .9, c: rnd(i, 4), h: rnd(i, 5), j: rnd(i, 6), T: null });
  }
  const A0 = th => (th % TAU + TAU) % TAU;
  const byU = G.map((_, i) => i).sort((a, b) => G[a].u - G[b].u);
  const byA = P.map((_, i) => i).sort((a, b) => A0(P[a].th) - A0(P[b].th));
  const step = G.length / P.length;
  byA.forEach((pi, n) => { G[byU[Math.floor(n * step)]].T = P[pi]; });
  SH.gr = G;
  return G;
}
function shade(u, v, r) {
  const c = Math.cos(v), nx = c * Math.cos(u), ny = c * Math.sin(u), nz = Math.sin(v);
  const X = nx * r.cy - nz * r.sy; let Z = nx * r.sy + nz * r.cy;
  const Y = ny * r.cp - Z * r.sp; Z = ny * r.sp + Z * r.cp;
  return Math.max(0, X * LX + Y * LY + Z * LZ);
}
const MC = ['// QEEPL_CANVAS_LIVE', 'struct canvas_state {', '    float zoom;', '    float gap;', '    vec2  camera;', '    bool  docked;', '};', '',
  'field sample_window(vec2 p) {', '    vec2 q = normalize(p);', '    float n = noise(q * 4.0);', '    return encode(n, q);', '}', '',
  'for (int w = 0; w < WINDOW_COUNT; ++w) {', '    dock(w, gap);', '    phase = delta_time;', '    radius = base_radius', '        + signal * response;', '}', '',
  'if (luminance > threshold) {', '    state.active = true;', '} else {', '    state.active = false;', '}'];
const MS = ['<capture id="SPECIMEN_01">', '  <channel>', '    <grid 16pt/>', '    <zoom 0.92/>', '  </channel>', '</capture>', '', 'fn trace(origin, dir) {', '  let hit = intersect(field)', '  return shade(hit)', '}', '', 'SYNC_ACTIVE', 'SYNC_TRACKING'];
const R3 = { ZC: 4.6, TB: 2.7, SP: .55 };
const R3BETA = (() => { const n = 400, a = [0]; let s = 0; for (let i = 1; i <= n; i++) { const k = (i - .5) / n; s += k ** .4 * (1 - k) ** 4; a.push(s); } return a.map(v => v / s); })();
const r3fly = k => { const x = clamp(k) * 400, i = Math.min(399, x | 0); return lerp(R3BETA[i], R3BETA[i + 1], x - i); };

// the author's mark in the bottom right corner, in the tone of the code on the sides (SVG paths, 220 box)
const R3LOGO = [
  'M184.659 181.753C184.335 182.138 184.387 182.705 184.717 183.085C189.67 188.781 194.572 194.424 199.58 200.173C200.029 200.688 199.914 201.482 199.337 201.848C193.497 205.556 187.853 209.115 182.007 212.826C181.531 213.128 180.904 213.028 180.546 212.593C177.916 209.4 175.341 206.263 172.765 203.187C171.07 201.085 169.239 199.051 167.612 196.881C166.662 195.594 165.713 195.594 164.357 196.137C156.354 198.916 148.15 201.152 139.605 201.491C118.855 202.305 100.952 196.069 86.6438 180.477C85.4906 179.189 85.2878 178.307 86.1005 176.747C90.7332 168.175 95.2497 159.543 99.9716 150.535C100.423 149.672 101.697 149.761 102.06 150.665C110.151 170.837 125.177 177.97 146.669 173.646C146.999 173.58 147.142 173.183 146.925 172.925C142.751 167.956 138.678 163.141 134.454 158.126C134.021 157.612 134.138 156.834 134.703 156.469C140.359 152.814 145.87 149.206 151.531 145.495C152.001 145.186 152.628 145.276 152.993 145.704C156.995 150.394 160.891 154.977 164.838 159.615C165.013 159.821 165.33 159.825 165.507 159.62C168.828 155.782 170.764 151.442 171.748 146.784C173.986 136.345 173.579 126.041 169.985 116.007C164.357 100.212 150.048 91.1967 133.299 92.6884C133.008 92.7122 132.717 92.7362 132.407 92.7603C131.544 92.8276 130.956 91.9197 131.357 91.1526C134.559 85.0165 137.658 79.1864 140.758 73.2996C141.029 72.7573 141.368 72.2827 141.639 71.7404C144.555 66.2494 144.555 66.2494 150.794 67.5373C181.445 74.0453 202.806 100.551 203.077 132.413C203.213 150.865 197.752 167.294 185.287 181.166C185.213 181.248 185.125 181.317 185.036 181.384C184.909 181.48 184.787 181.6 184.659 181.753Z',
  'M18.0157 202.055C17.439 202.024 17 201.524 17 200.946C17 156.38 17 112.14 17 67.7047C17 67.0881 17.5001 66.5881 18.1169 66.5881C45.1727 66.5881 72.1043 66.5881 99.2242 66.5881C99.841 66.5881 100.341 67.0879 100.341 67.7045C100.341 75.1804 100.341 82.7177 100.341 90.4188C100.341 91.0354 99.8411 91.5354 99.2243 91.5354C82.4748 91.5354 65.7833 91.5354 48.9716 91.5354C48.3548 91.5354 47.8547 92.0354 47.8547 92.652C47.8547 101.371 47.8547 109.822 47.8547 118.483C47.8547 119.1 48.3548 119.6 48.9716 119.6C64.7021 119.6 80.268 119.6 96.4859 119.6C97.1852 119.6 97.7161 120.236 97.6285 120.93C97.4181 122.595 97.3383 124.14 96.7469 125.431C93.832 131.328 90.5767 137.091 87.5924 142.988C86.8463 144.48 85.7612 144.683 84.3371 144.683C73.1486 144.614 61.9595 144.683 50.7705 144.683C50.2048 144.683 49.6111 144.683 48.9716 144.683C48.3548 144.683 47.8547 145.182 47.8547 145.799C47.8547 155.819 47.8547 165.671 47.8547 175.631C47.8547 176.247 48.3548 176.747 48.9716 176.747C55.2479 176.747 61.4339 176.747 67.7567 176.747C68.5317 176.747 69.167 177.551 68.8629 178.264C68.8267 178.349 68.7866 178.431 68.7407 178.511C64.9433 185.764 61.1458 193.085 57.2127 200.271C56.738 201.085 55.4496 201.966 54.5681 201.966C42.6594 202.102 30.7509 202.034 18.775 202.034C18.7219 202.034 18.669 202.038 18.6163 202.044C18.4244 202.066 18.2302 202.066 18.0157 202.055Z',
  'M148.673 61.2103C147.934 61.1065 147.544 60.2983 147.889 59.6367C150.157 55.277 152.38 50.9732 154.658 46.7253C161.304 34.184 168.017 21.5749 174.596 8.96588C175.342 7.54238 176.088 7 177.715 7C186.259 7.06778 194.804 7 203.415 7C204.093 7 204.771 7.06778 205.449 7.13556C208.57 7.67793 209.383 9.84715 207.281 12.1521C203.959 15.6772 200.5 19.0667 197.109 22.4562C186.123 33.4383 174.867 44.0814 164.356 55.4024C159.7 60.4337 154.87 62.081 148.673 61.2103Z',
  'M35.5805 16.4229C46.2949 16.4229 53.6185 23.9476 53.6185 35.0653C53.6185 45.844 46.0913 53.5721 35.6483 53.6399C25.2052 53.7077 17.6103 45.9118 17.5423 35.133C17.4745 24.2187 25.0017 16.4906 35.5805 16.4229Z',
  'M82.1003 16.4229C92.6792 16.4229 99.9345 24.0154 99.9345 34.9975C99.9345 45.9795 92.4083 53.6399 81.7611 53.6399C71.3859 53.6399 63.8587 45.7084 63.8587 34.9975C63.8587 24.151 71.4537 16.4229 82.1003 16.4229Z'
];
// the box of the mark on screen: right edge in line with the code margin, bottom mirrors the top of the code
function r3logoBox() {
  const h = U * .0325, s = h / 206, x0 = Math.max(W * .035, 16), fs = Math.max(8, U * .0135);
  // in the corner, on the right edge of the code above it; on a narrow screen against the right margin
  const right = W > H * 1.2 ? W - x0 - fs * 18 + Math.max(...MS.map(l => l.length)) * fs * .6 : W - x0;
  const x = right - 208.5 * s;
  return { s, x, y: H / 2 + U * .43 - 213 * s };
}
function r3logo(t, A) {
  const al = .32 * ss(0, .3, t) * (1 - ss(.66, .92, t));
  if (al <= .004) return;
  const b = r3logoBox();
  SH.logoP = SH.logoP || R3LOGO.map(d => new Path2D(d));
  ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = A.grain.color;
  ctx.transform(b.s, 0, 0, b.s, b.x, b.y);
  for (const p of SH.logoP) ctx.fill(p);
  ctx.restore();
}
function r3setup() {
  if (SH.r3) return SH.r3;
  const P = tileParts(), G = grains();
  let end = 0; for (const p of P) end = Math.max(end, p.t0 + p.dur);
  R3.TE = R3.TB + end * R3.SP;   // the last glyph lands, the camera stands in the final pose
  R3.TL = R3.TE + .45;           // the tile opens into the canvas
  R3.D = R3.TL + 1.5;
  // every character of the code on the sides is paired with a free grain of the ring and becomes it
  const free = G.filter(gp => !gp.T).map((gp, i) => [rnd(i, 51), gp]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const chars = [];
  const add = (lines, side) => lines.forEach((ln, li) => [...ln].forEach((ch, ci) => {
    if (ch === ' ' || IDX[ch] === undefined) return;
    const n = chars.length, gp = free[n];
    const lead = side === 0 ? 1 - Math.min(1, ci / 34) : Math.min(1, ci / 26);
    const c = { side, li, ci, ch: IDX[ch], gp, sw: rnd(n, 52) < .5 ? -1 : 1,
      ty: .02 + li * .012 + ci * .002, ps: .55 + lead * .28 + rnd(n, 53) * .17 };
    c.arr = c.ps + .42 + rnd(n, 54) * .15;
    gp.ch = c;
    chars.push(c);
  }));
  add(MC, 0); add(MS, 1);
  // the mark turns into dots in place and they leave for the ring together with the code, left to right
  const pts = sample(220, 220, x => { x.fillStyle = TINT; for (const d of R3LOGO) x.fill(new Path2D(d)); }, 12);
  pts.forEach(([px, py]) => {
    const n = chars.length, gp = free[n], lx = px + 110, ly = py + 110;
    const c = { side: 2, lx, ly, ch: IDX['·'], gp, sw: rnd(n, 52) < .5 ? -1 : 1, ty: 0,
      ps: .86 + (lx - 17) / 191 * .18 + rnd(n, 53) * .1 };
    c.arr = c.ps + .42 + rnd(n, 54) * .15;
    gp.ch = c;
    chars.push(c);
  });
  SH.r3 = { chars };
  return SH.r3;
}

function r3cam(t) {
  const p1 = lerp(-.95, -.03, eio(prog(t, .05, 1.75)));
  const p = lerp(p1, 0, eio(prog(t, 2.9, 4.5)));
  const d0 = lerp(3.1, 1.6, eio(prog(t, .1, 1.25)));
  const d = lerp(d0, 3.1, eio(prog(t, 2.4, 4.5)));
  const zA = -d * Math.cos(p), zE = R3.ZC - 3.1;
  let zc = lerp(zA, zE, r3fly(prog(t, 1.15, R3.TE)));
  zc += (3.1 + R3C.DC - R3C.DF) * eio(prog(t, R3.TL, R3.TL + 1.5));
  return { r: rot(0, p), dist: d, f: 1.5 * U, cx: W / 2, cy: H / 2, cz: zc + d * Math.cos(p), zc };
}

// grains: microscope ring -> tube -> past the camera; carriers: tube -> orbit round the tile -> the tile
function r3pz(p, t) { return p.part === 1 ? lerp(p.z, -.075, ss(R3.TE - .8, R3.TE, t)) : p.z; }
function r3land(A, p, tau, t, cm) {
  let x = p.x, y = p.y;
  if (t > R3.TL) {
    if (p.part === 2 || p.part === 3) {
      const q = ss(0, 1, (1.6 - (R3.ZC - cm.zc)) / 1.4), push = .4 * q * q;
      x += Math.cos(p.th) * push; y += Math.sin(p.th) * push;
    }
    proj(x, y, r3pz(p, t) + R3.ZC - cm.cz, cm.r, cm.dist, cm.f, cm.cx, cm.cy);
    if (PZ + cm.dist < .15) return;
    const s = Math.min(U * (p.part === 0 ? .03 : .018), .0362 * PS[p.part] * PK);
    g([A.rim, A.mid, A.dim, A.hi][p.part], codeChar(p.ci, t, 1.2 * p.cs), PX, PY, s, PA[p.part] * (.8 + .2 * Math.sin(t * 3 + p.a0)));
    return;
  }
  tileGlyph(A, p, 1, tau, t, x, y, r3pz(p, t) + R3.ZC - cm.cz, cm, 1, 0, false);
}
let RX = 0, RY = 0, RZ = 0, RW1 = 0, RW2 = 0, RA = 0;
function r3pos(gp, t) {
  const p = gp.T, spin = .28 * t + .6 * ss(.8, 1.7, t) + 1.2 * ss(1.4, 3.4, t);
  const rr = Tr + gp.d, cv = Math.cos(gp.v), ang = gp.u + spin;
  const w1 = ss(1.0 + gp.h * .45, 1.75 + gp.h * .45, t);
  let r = lerp(TR + rr * cv, .24 + .08 * gp.j, w1);
  let z = lerp(rr * Math.sin(gp.v), .05 + gp.h * 4.3, w1);
  if (!p) {
    // the walls drift towards the camera, then open outwards like an iris, the far end first, out of the frame
    const u = Math.max(0, t - 1.7); z -= 1.9 * (u - .3 * (1 - Math.exp(-u / .3))) * w1;
    r *= 1 + .6 * u * u * w1;
  }
  let x = r * Math.cos(ang), y = r * Math.sin(ang), w2 = 0;
  if (p) {
    const rel = clamp(R3.TB + p.t0 * R3.SP - .65, 2.05, 9);
    w2 = eio(prog(t, rel, rel + .7));
    if (w2 > 0) {
      const tilt = lerp(Math.PI / 2, .42, eio(prog(t, 2.1, 3.5))), RO = .66 + .4 * gp.j, s = Math.sin(ang);
      x = lerp(x, RO * Math.cos(ang), w2); y = lerp(y, RO * s * Math.sin(tilt) + (gp.c - .5) * .1, w2); z = lerp(z, R3.ZC + RO * s * Math.cos(tilt) * .7, w2);
    }
  }
  RX = x; RY = y; RZ = z; RW1 = w1; RW2 = w2; RA = ang;
}
function r3grains(t, cm, A) {
  const G = grains(), tau = (t - R3.TB) / R3.SP, wide = W > H * 1.2;
  ctx.globalCompositeOperation = 'lighter';
  const focus = 1 + 2.2 * (1 - eo3(prog(t, 0, .85)));
  const DT = .03, sk = ss(1.0, 1.7, t) * (1 - ss(1.95, 2.45, t)), streaky = sk > .01, cp = streaky ? r3cam(t - DT) : null;
  const ink = pal().grain;
  ctx.lineCap = 'round';
  for (const gp of G) {
    const p = gp.T;
    const k = p ? eo3(prog(tau, p.t0, p.t0 + p.dur)) : 0;
    if (k >= 1) { r3land(A, p, tau, t, cm); continue; }
    r3pos(gp, t);
    let x = RX, y = RY, z = RZ;
    const w1 = RW1, w2 = RW2, ang = RA;
    if (p) {
      if (k > 0) {
        // the flight onto the tile, on an arc as in Сборка; the dot grows into the glyph on the way
        const fx = lerp(x, p.x, k), fy = lerp(y, p.y, k) - Math.sin(k * Math.PI) * .25 * p.arc, fz = lerp(z, r3pz(p, t) + R3.ZC, k) - cm.cz;
        tileGlyph(A, p, k, tau, t, fx, fy, fz, cm, ss(0, .35, k), .12, false);
        if (k < .35) {
          proj(fx, fy, fz, cm.r, cm.dist, cm.f, cm.cx, cm.cy);
          if (PZ + cm.dist > .15) gc(A.grain, '·', PX, PY, Math.min(U * .022, .0186 * gp.s * PK), .7 * (1 - k / .35));
        }
        continue;
      }
    }
    proj(x, y, z - cm.cz, cm.r, cm.dist, cm.f, cm.cx, cm.cy);
    const depth = PZ + cm.dist;
    if (depth < .15) continue;
    const hx = PX, hy = PY, hk = PK;
    const b = lerp(lerp(shade(ang, gp.v, cm.r), .3 + .6 * gp.c, w1), .95, w2);
    const fog = lerp(lerp(1, clamp(2.8 / depth), w1), 1, w2);
    const sz = Math.min(U * .022, .0186 * gp.s * hk) * focus * (1 + .35 * w2);
    const al = (.16 + .8 * b) * fog / (focus * focus);
    if (gp.ch && (gp.ch.side !== 1 || wide) && t < gp.ch.arr) { gp.sx = hx; gp.sy = hy; gp.ss = sz; gp.sa = al; continue; }
    if (streaky) {
      // the way it came in the last moment: speed reads as a streak, a slow grain stays a dot
      r3pos(gp, t - DT);
      proj(RX, RY, RZ - cp.cz, cp.r, cp.dist, cp.f, cp.cx, cp.cy);
      if (PZ + cp.dist > .15) {
        const dx = hx - PX, dy = hy - PY, L = Math.hypot(dx, dy), cap = Math.min(1, sz * 3 / Math.max(L, 1e-6));
        if (L > sz * .6) {
          ctx.globalAlpha = Math.min(1, al * .32 * sk); ctx.strokeStyle = ink.color || TINT; ctx.lineWidth = Math.max(1, sz * .12);
          ctx.beginPath(); ctx.moveTo(hx - dx * cap, hy - dy * cap); ctx.lineTo(hx, hy); ctx.stroke();
        }
      }
    }
    gc(A.grain, gp.c < .6 ? '.' : gp.c < .9 ? '·' : ':', hx, hy, sz, al);
  }
}

// the code on the sides: typed in, then every character flies into its grain of the ring
function r3chars(t, A) {
  if (t > 1.8) return;
  const { chars } = r3setup(), fs = Math.max(8, U * .0135), x0 = Math.max(W * .035, 16), y0 = H / 2 - U * .43, wide = W > H * 1.2;
  const s0 = fs / .708, lb = r3logoBox();
  ctx.globalCompositeOperation = 'lighter';
  r3logo(t, A);
  for (const c of chars) {
    if (t < c.ty || t >= c.arr || (c.side === 1 && !wide)) continue;
    const mark = c.side === 2;
    const hx = mark ? lb.x + c.lx * lb.s : c.side === 0 ? x0 + c.ci * fs * .6 + fs * .3 : W - x0 - fs * 18 + c.ci * fs * .6 + fs * .3;
    const hy = mark ? lb.y + c.ly * lb.s : c.side === 0 ? y0 + c.li * fs * 1.5 : y0 + fs * 2 + c.li * fs * 1.5;
    const gp = c.gp;
    if (t < c.ps || gp.sx === undefined) { if (mark) g(A.grain, c.ch, hx, hy, s0 * .6, .32 * ss(.62, .9, t)); else g(A.grain, c.ch, hx, hy, s0, .32); continue; }
    const e = eio(prog(t, c.ps, c.arr)), gx = gp.sx, gy = gp.sy;
    const mx = (hx + gx) / 2 + (gy - hy) * .28 * c.sw, my = (hy + gy) / 2 - (gx - hx) * .28 * c.sw;
    const x = (1 - e) * (1 - e) * hx + 2 * e * (1 - e) * mx + e * e * gx, y = (1 - e) * (1 - e) * hy + 2 * e * (1 - e) * my + e * e * gy;
    const s = lerp(mark ? s0 * .6 : s0, gp.ss, e), al = lerp(.32, gp.sa, e), m = ss(.6, .95, e);
    g(A.grain, c.ch, x, y, s, al * (1 - m));
    gc(A.grain, '·', x, y, s, al * m);
  }
}
let raf,finished=false,elapsed=0,previous;
function skip(event){
  if(event.type==='keydown'&&event.key!=='Escape')return;
  stop();
}
function resume(){
  cancelAnimationFrame(raf);previous=undefined;
  if(!document.hidden&&!finished)raf=requestAnimationFrame(render);
}
function stop(){
  if(finished)return;
  finished=true;cv.hidden=true;cancelAnimationFrame(raf);
  document.removeEventListener('visibilitychange',resume);
  reduced.removeEventListener('change',stop);
  window.removeEventListener('keydown',skip);
  cv.removeEventListener('click',skip);
  cv.width=1;cv.height=1;
  try{localStorage.setItem('qeepl-intro','1')}catch{}
}
function scatter(progress){
  ctx.globalCompositeOperation='source-over';ctx.font='12px '+FACE;
  const color=token('paper');ctx.fillStyle=color;
  const cell=12;
  for(let y=0;y<H;y+=cell){
    let edge=(W/2+240)*progress-100+28*Math.sin(y*.022)+16*Math.cos(y*.061);
    for(const dir of [-1,1]){
      let a=W/2+edge*dir;
      if(edge<=0)continue;
      ctx.clearRect(W/2,y,edge*dir,cell);
      for(let j=-4;j<6;j++){
        let u=a+dir*j*cell;
        if(rnd(j,y)<.45)continue;
        if(j>=0&&rnd(j,y+4)<.64)ctx.clearRect(u,y,cell,cell);
        if(j<0&&rnd(j,y+4)<.32){ctx.globalAlpha=1;ctx.fillStyle=BG2;ctx.fillRect(u,y,cell,cell)}
        ctx.fillStyle=u<W/2&&j<0?BG2:color;
        ctx.globalAlpha=(1-Math.abs(j)/6)*(1-progress);
        ctx.fillText(CODE[~~(rnd(y,j)*NC)],u,y+10);
      }
    }
  }
}
// Draw the complete timeline on visible frames, including the last pose.
function render(now){
  if(finished||document.hidden)return;
  elapsed+=Math.min(64,now-(previous??now));previous=now;
  const t=Math.min(elapsed/1000,R3.D);
  const A=pal(),cm=r3cam(t);
  backdrop(t,cm);
  r3grains(t,cm,A);r3chars(t,A);
  raf=requestAnimationFrame(t===R3.D?stop:render);
}
reduced.addEventListener('change',stop);
window.addEventListener('keydown',skip);cv.addEventListener('click',skip);
cv.hidden=false;
document.fonts.load('500 16px '+FACE).catch(()=>{}).then(()=>{
  if(finished)return;
  buildShapes();r3setup();
  document.addEventListener('visibilitychange',resume);resume();
}).catch(stop);
})();
