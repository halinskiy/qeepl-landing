import { contentFor, date, escape, inline, read, releasesUrl } from "./content.mjs";

function block(row, { fill, copy }) {
  const text = str => inline(fill(str));
  if ("p" in row) return `<p>${text(row.p)}</p>`;
  if ("h3" in row) return `<h3 class="type-sub">${text(row.h3)}</h3>`;
  if ("code" in row) {
    return `<pre class="type-mono" data-lang="${escape(row.lang || "")}"><code>${escape(fill(row.code))}</code></pre>`;
  }
  if ("ol" in row || "ul" in row) {
    const tag = row.ol ? "ol" : "ul";
    return `<${tag}>${row[tag].map(line => `<li>${text(line)}</li>`).join("\n")}</${tag}>`;
  }
  if ("table" in row) {
    const rows = row.table.map(([k, v]) =>
      `<tr><th scope="row">${text(k)}</th><td>${text(v)}</td></tr>`);
    return `<table><tbody>${rows.join("\n")}</tbody></table>`;
  }
  if ("figure" in row) {
    const step = copy.howItWorks.steps[row.figure];
    if (!step?.image) return "";
    return `<figure><img src="/docs${escape(step.image)}" alt="${escape(step.imageAlt || step.heading)}"
      width="1536" height="1024" decoding="async"></figure>`;
  }
  throw Error("Unknown document block: " + Object.keys(row).join(", "));
}

// Keep every historical anchor and all the notes available to browser search.
function changelog(content) {
  const months = new Map();
  for (const { version, date: iso, items } of read(content, "changelog").releases) {
    const when = date(iso);
    const day = when && new Date(iso).toISOString().slice(0, 10);
    const id = "m-" + (day?.slice(0, 7) || "undated");
    if (!months.has(id)) months.set(id, { id, heading: date(iso, true) || "Earlier", entries: [] });
    const anchor = "v" + escape(version.replaceAll(".", "-"));
    const notes = items.map(item => `<li>${inline(item.replace(/[\u00ab\u00bb]/g, '"'))}</li>`).join("\n");
    months.get(id).entries.push(`<div class="release">
  <h3 class="type-mono" id="${anchor}"><a href="/changelog/#${anchor}">${escape(version)}</a>${when ? `<time datetime="${day}">${when}</time>` : ""}</h3>
  <ul>${notes}</ul>
</div>`);
  }
  return Array.from(months.values());
}

function buttons({ doc, fill }) {
  return `<div class="reader-actions">
  <a class="cta" data-track-event="cta_download_click" data-track-source="download_page" href="/install/"><svg aria-hidden="true"><use href="#get"/></svg>${escape(doc.cta)}</a>
  <a class="cta secondary" data-track-event="cta_github_click" data-track-source="download_page" href="${releasesUrl}" target="_blank" rel="noopener noreferrer">${escape(doc.ctaSecondary)}<svg aria-hidden="true"><use href="#out"/></svg></a>
</div>
<p class="type-small hint">${inline(fill(doc.ctaHint))}</p>`;
}

export const renderPage = name => context => {
  const data = contentFor(context, name);
  const { doc, fill } = data;
  const sections = doc.sections.map(({ id, heading, blocks }) =>
    ({ id, heading, entries: blocks.map(row => block(row, data)) }));
  if (name === "changelog") sections.push(...changelog(context.content));
  const contents = sections.map(({ id, heading }) =>
    `<a href="#${escape(id)}">${escape(heading)}</a>`).join("\n");
  return `<header class="type-body">
  <h1>${escape(doc.heading)}</h1>
  <p class="reader-sub">${inline(fill(doc.sub))}</p>
  ${doc.cta ? buttons(data) : ""}
  <div class="reader-intro">${doc.lead.map(line => `<p>${inline(fill(line))}</p>`).join("\n")}</div>
</header>
${sections.length ? `<nav class="contents${name === "changelog" ? " months" : ""}" aria-label="On this page">
  ${contents}
</nav>` : ""}
<article class="type-body">
  ${sections.map(({ id, heading, entries }) => `<section aria-labelledby="${escape(id)}">
    <h2 class="type-section" id="${escape(id)}">${escape(heading)}</h2>
    ${entries.join("\n")}
  </section>`).join("\n")}
</article>`;
};
