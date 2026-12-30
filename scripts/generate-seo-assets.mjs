#!/usr/bin/env node
// generate-seo-assets.mjs
//
// Cuts every icon the site needs from the Qeepl app icon:
//   assets/qeepl-icon-1024.png  the 1024 image from Qeepl.icns
//     (iconutil -c iconset /Applications/Qeepl.app/Contents/Resources/Qeepl.icns)
//     a squircle on a transparent canvas, with the macOS drop shadow.
//
// The squircle is cut out of the canvas and its shadow removed, so the
// corners are truly transparent on any background. Emits into public/
// (committed, so the deploy needs no image tools):
//   favicon-16/32/48.png, favicon.ico   the squircle, transparent corners
//   brand-mark-128/256.png              nav and footer mark
//   apple-icon.png                      180, corners filled (iOS rounds them)
//   icon-192.png, icon-512.png          PWA icons
//
// public/og-image.png (1200 x 630) is not made by this script: it is a
// screenshot of assets/og-card.html at a 1200 x 630 viewport. After a new
// image, raise the ?v= on its URL (landing/render/metadata.mjs,
// landing/index.html, src/lib/page-meta.ts) so link previews refetch it.
//
// Re-run after changing the icon: npm run seo:assets

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const PUBLIC = path.join(ROOT, "public");

// Squircle bounds inside the 1024 canvas (macOS icon grid: 824 at 100).
const BOX = { left: 100, top: 100, width: 824, height: 824 };

/** The squircle alone: cropped, the dark drop shadow made transparent. */
async function squircle(src) {
  const { data, info } = await sharp(src)
    .extract(BOX)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  // The face (with its rim) is opaque; the shadow around it is see-through.
  // Find the opaque span on every row and column, then clear everything
  // outside it, so the corners go fully transparent and nothing inside
  // (the prompt glyph) is touched.
  const solid = (x, y) => data[(y * width + x) * 4 + 3] >= 250;
  const rowL = new Int32Array(height).fill(width);
  const rowR = new Int32Array(height).fill(-1);
  const colT = new Int32Array(width).fill(height);
  const colB = new Int32Array(width).fill(-1);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      if (x < rowL[y]) rowL[y] = x;
      if (x > rowR[y]) rowR[y] = x;
      if (y < colT[x]) colT[x] = y;
      if (y > colB[x]) colB[x] = y;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inside = x >= rowL[y] && x <= rowR[y] && y >= colT[x] && y <= colB[x];
      if (!inside) data[(y * width + x) * 4 + 3] = 0;
    }
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function sized(mark, size) {
  return sharp(mark).resize(size, size, { kernel: "lanczos3" }).png().toBuffer();
}

async function onFace(mark, size) {
  // iOS masks the touch icon itself and fills transparency with black,
  // so the corners get the face's own light grey instead.
  const inner = await sized(mark, size);
  return sharp({ create: { width: size, height: size, channels: 4, background: "#e9e9e9" } })
    .composite([{ input: inner }])
    .flatten({ background: "#e9e9e9" })
    .png()
    .toBuffer();
}

async function main() {
  const mark = await squircle(path.join(ASSETS, "qeepl-icon-1024.png"));
  await writeFile(path.join(ASSETS, "qeepl-icon.png"), mark);

  const fav = {};
  for (const s of [16, 32, 48]) {
    fav[s] = await sized(mark, s);
    await writeFile(path.join(PUBLIC, `favicon-${s}.png`), fav[s]);
  }
  await writeFile(path.join(PUBLIC, "favicon.ico"), await pngToIco([fav[16], fav[32], fav[48]]));

  await writeFile(path.join(PUBLIC, "brand-mark-128.png"), await sized(mark, 128));
  await writeFile(path.join(PUBLIC, "brand-mark-256.png"), await sized(mark, 256));
  await writeFile(path.join(PUBLIC, "apple-icon.png"), await onFace(mark, 180));
  await writeFile(path.join(PUBLIC, "icon-192.png"), await sized(mark, 192));
  await writeFile(path.join(PUBLIC, "icon-512.png"), await sized(mark, 512));
  console.log("seo assets written to public/");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
