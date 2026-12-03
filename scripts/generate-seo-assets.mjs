#!/usr/bin/env node
// generate-seo-assets.mjs
//
// Cuts every icon the site needs from the Qeepl app icon:
//   assets/qeepl-icon.png  the app's own icon art (824 x 824, transparent)
//   assets/qeepl-icon.svg  a flat vector version for the browser tab
//
// Emits into public/ (committed, so the deploy needs no image tools):
//   icon.svg                 vector favicon
//   favicon-16/32/48.png     raster favicons
//   favicon.ico              16/32/48 in one file
//   apple-icon.png           180, on white
//   icon-192.png, icon-512   PWA icons, on white
//   brand-mark-128/256.png   nav and footer mark
//
// public/og-image.png (1200 x 630) is a screenshot of the page header and
// a canvas picture; it is made by hand, not by this script.
//
// Re-run after changing the icon: npm run seo:assets

import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const PUBLIC = path.join(ROOT, "public");

async function square(src, size) {
  return sharp(src).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
}

async function onWhite(src, size, inset) {
  const inner = Math.round(size * (1 - 2 * inset));
  const mark = await square(src, inner);
  return sharp({ create: { width: size, height: size, channels: 3, background: "#ffffff" } })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toBuffer();
}

async function main() {
  const icon = await readFile(path.join(ASSETS, "qeepl-icon.png"));
  await copyFile(path.join(ASSETS, "qeepl-icon.svg"), path.join(PUBLIC, "icon.svg"));

  const fav = {};
  for (const s of [16, 32, 48]) {
    fav[s] = await square(icon, s);
    await writeFile(path.join(PUBLIC, `favicon-${s}.png`), fav[s]);
  }
  await writeFile(path.join(PUBLIC, "favicon.ico"), await pngToIco([fav[16], fav[32], fav[48]]));

  await writeFile(path.join(PUBLIC, "brand-mark-128.png"), await square(icon, 128));
  await writeFile(path.join(PUBLIC, "brand-mark-256.png"), await square(icon, 256));
  await writeFile(path.join(PUBLIC, "apple-icon.png"), await onWhite(icon, 180, 0.08));
  await writeFile(path.join(PUBLIC, "icon-192.png"), await onWhite(icon, 192, 0.1));
  await writeFile(path.join(PUBLIC, "icon-512.png"), await onWhite(icon, 512, 0.1));
  console.log("seo assets written to public/");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
