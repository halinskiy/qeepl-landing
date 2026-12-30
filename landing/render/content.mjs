import { readFileSync } from "node:fs";
import { join } from "node:path";

export const releasesUrl = "https://github.com/halinskiy/qeepl-updates/releases";
export const read = (dir, file) => JSON.parse(readFileSync(join(dir, file + ".json"), "utf8"));
export const escape = text => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("$", "&#36;");

export function date(iso, monthOnly = false) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return null;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: monthOnly ? undefined : "numeric", month: "long", year: "numeric", timeZone: "UTC"
  });
}

export function contentFor({ content, release }, name) {
  const doc = read(content, "pages/" + name);
  const copy = read(content, "copy");
  const facts = read(content, "facts");
  const vars = {
    ...release, releaseDate: date(release.publishedAt) || "recently", releasesUrl,
    email: copy.support.email, os: facts.os, processor: facts.processor, language: facts.language,
    notSupported: facts.notSupported, signed: facts.signed, dataLocation: facts.dataLocation,
    mcpBinary: facts.mcp.binary, mcpClaude: facts.mcp.claude, mcpCodex: facts.mcp.codex,
    mcpNotRunning: facts.mcp.notRunning
  };
  const fill = text => text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(vars, key) || vars[key] == null) throw Error(`${name}: missing ${key}`);
    return vars[key];
  });
  return { doc, copy, fill };
}

// Escape first. Only the small markup vocabulary used by the content is allowed.
export function inline(text) {
  return escape(text).replace(/`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)[*][*]/g,
    (_, code, link, href, strong) => {
      if (code) return `<code class="type-mono">${code}</code>`;
      if (strong) return `<strong>${strong}</strong>`;
      if (!/^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)) return link;
      const extra = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${href}"${extra}>${link}</a>`;
    });
}
