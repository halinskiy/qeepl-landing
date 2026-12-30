// The home page and the pages of the new design (Changelog, Download, Install, Quick start, MCP server,
// Features, Privacy Policy, Terms, 404) are the static site in landing/. It is a source folder:
// partials/ (one header, one footer), render/ (pages built from content/) and build.mjs.
// This step runs after `next build`: it renders landing/ with the release data from content/ into a
// temporary folder and lays the result over out/, so its pages win over the Next.js ones.
// Next.js still builds the other /docs/* pages, llms.txt, the sitemap, the icons and the og-image.
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const to = join(root, "out");
if (!existsSync(to)) throw new Error("out/ is missing: run next build first");

const built = mkdtempSync(join(tmpdir(), "qeepl-landing-"));
try {
  execFileSync(process.execPath, [join(root, "landing", "build.mjs"), built, "--content", join(root, "content")], { stdio: "inherit" });
  cpSync(built, to, { recursive: true, force: true });
  // GitHub Pages answers unknown paths with 404.html; Next also writes /404/, keep it the same page.
  mkdirSync(join(to, "404"), { recursive: true });
  cpSync(join(built, "404.html"), join(to, "404", "index.html"), { force: true });
} finally {
  rmSync(built, { recursive: true, force: true });
}
console.log("landing/ rendered with content/ and laid over out/");
