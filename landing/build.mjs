// Renders the site into an output folder: shared parts, release data and generated pages.
//   node build.mjs <out> [--content <dir>]
// <dir> holds release.json, changelog.json and the other content files (default: ../dev/content;
// in production the qeepl-landing repo passes its own content/ folder).
//   <!--include:NAME-->  is replaced by partials/NAME.html (one header, one footer for every page;
//                        on the home page /#links become #links so the page scrolls in place)
//   <!--render:NAME-->   is replaced by what render/NAME.mjs returns: export default ({content, release}) => html
//   {{version}} {{dmgUrl}} {{dmgName}} {{publishedAt}} come from release.json
import { cpSync, readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const out = args[0] && resolve(args[0]);
if (!out) throw new Error("usage: node build.mjs <out> [--content <dir>]");
if (!relative(here, out).startsWith("..")) throw new Error("build outside the site folder, e.g. ../out");
const at = args.indexOf("--content");
const content = resolve(at > -1 ? args[at + 1] : join(here, "..", "dev", "content"));
const release = JSON.parse(readFileSync(join(content, "release.json"), "utf8"));
const buildOnly = new Set(["partials", "render", "build.mjs", ".impeccable"]);

mkdirSync(out, { recursive: true });
for (const name of readdirSync(here)) {
  if (!buildOnly.has(name)) cpSync(join(here, name), join(out, name), { recursive: true, force: true });
}

const partial = (name) => readFileSync(join(here, "partials", name + ".html"), "utf8");
const renderers = {};
async function render(name) {
  renderers[name] ??= (await import(pathToFileURL(join(here, "render", name + ".mjs")))).default;
  return renderers[name]({ content, release });
}

async function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { await walk(path); continue; }
    if (!path.endsWith(".html")) continue;
    const home = relative(out, path) === "index.html";
    let html = readFileSync(path, "utf8").replace(/<!--include:([\w-]+)-->\n?/g, (_, n) => {
      const part = partial(n);
      return home ? part.replaceAll('href="/#', 'href="#') : part;
    });
    for (const [mark, n] of [...html.matchAll(/<!--render:([\w-]+)-->/g)]) html = html.replace(mark, await render(n));
    html = html
      .replaceAll("{{version}}", release.version)
      .replaceAll("{{dmgUrl}}", release.dmgUrl)
      .replaceAll("{{dmgName}}", release.dmgName)
      .replaceAll("{{publishedAt}}", release.publishedAt);
    writeFileSync(path, html);
  }
}
await walk(out);
console.log(`built ${out} (version ${release.version})`);
