// Since 30.12.2026 the home page, Privacy Policy and Terms of qeepl.app are the static site in landing/
// (the new design). Next.js still builds /download/, /changelog/, /docs/*, /install/, llms.txt, the sitemap
// and the icons; this step runs after `next build` and lays landing/ over out/, so its files win.
// {{version}} and {{dmgUrl}} in landing/index.html become the latest release from content/release.json.
import { cpSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const from = join(root, "landing");
const to = join(root, "out");
if (!existsSync(to)) throw new Error("out/ is missing: run next build first");

cpSync(from, to, { recursive: true, force: true });

const release = JSON.parse(readFileSync(join(root, "content/release.json"), "utf8"));
const page = join(to, "index.html");
const html = readFileSync(page, "utf8")
  .replaceAll("{{version}}", release.version)
  .replaceAll("{{dmgUrl}}", release.dmgUrl);
writeFileSync(page, html);
console.log(`landing/ laid over out/ (home, privacy-policy, terms), version ${release.version}`);
