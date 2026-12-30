import { contentFor, escape } from "./content.mjs";

const origin = "https://qeepl.app";
const image = origin + "/og-image.png?v=2";
const imageAlt = "Qeepl: agent terminals, one canvas. Terminal and note windows on the Qeepl canvas.";
const special = {
  install: {
    title: "Installing Qeepl", ogTitle: "Qeepl",
    description: "Your Qeepl download started. Open the disk image, drag Qeepl to Applications, then launch it."
  },
  404: {
    title: "Not found | Qeepl", ogTitle: "Not found | Qeepl",
    description: "The page you were looking for moved or never existed. Head back to the Qeepl home page."
  }
};

// Static pages: their copy lives in landing/<name>/index.html, not in content/.
const legal = {
  "privacy-policy": {
    title: "Privacy Policy", ogTitle: "Qeepl Privacy Policy", heading: "Privacy Policy",
    description: "What the Qeepl Mac app and this site send, and what stays on your Mac. Never window titles, file paths, clipboard or keystrokes; site analytics only after you accept."
  },
  terms: {
    title: "Terms", ogTitle: "Qeepl Terms", heading: "Terms",
    description: "Plain-language terms for Qeepl, the free Mac app for terminals and notes: no account, nothing to pay, and the agents you run stay your responsibility."
  }
};

function schema({ article, title, description, url, label, modified }) {
  const studio = "https://halinskiy.github.io/3mpq-studio/";
  const org = { "@type": "Organization", "@id": studio + "#org", name: "3mpq Studio", url: studio };
  const graph = [{
    "@type": article ? "TechArticle" : "WebPage", "@id": url + (article ? "#article" : "#webpage"),
    url, name: title, description, inLanguage: "en", isPartOf: { "@id": origin + "/#website" },
    about: { "@id": origin + "/#software" },
    ...(article ? { headline: title, author: org, publisher: org, mainEntityOfPage: url } : {}),
    ...(modified ? { dateModified: modified } : {})
  }, {
    "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Qeepl", item: origin + "/" },
      { "@type": "ListItem", position: 2, name: label, item: url }
    ]
  }];
  const data = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replaceAll("<", "\\u003c").replaceAll("$", "\\u0024");
  return `<script type="application/ld+json">${data}</script>`;
}

export const metadata = name => context => {
  const article = name === "quick-start" || name === "mcp";
  const missing = name === "404";
  const url = origin + (article ? "/docs/" : "/") + name + "/";
  const fixed = special[name] || legal[name];
  const { doc, fill } = fixed ? { doc: fixed, fill: s => s } : contentFor(context, name);
  const title = /\bQeepl\b/.test(doc.title) ? doc.title : doc.title + " | Qeepl";
  const description = fill(doc.description);
  const og = escape(doc.ogTitle);
  const desc = escape(description);
  return `<title>${escape(title)}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="${special[name] ? "noindex, follow" : "index, follow, max-image-preview:large"}">
<meta name="theme-color" content="#f1eee7">
<link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="text/plain" title="llms.txt" href="${origin}/llms.txt">
<meta property="og:title" content="${og}">
<meta property="og:description" content="${desc}">
<meta name="twitter:title" content="${og}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:card" content="${missing ? "summary" : "summary_large_image"}">
${missing ? "" : `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Qeepl">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="website">
<meta property="og:image" content="${image}">
<meta property="og:image:secure_url" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${imageAlt}">
<meta property="og:image:type" content="image/png">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${imageAlt}">`}
${special[name] ? "" : schema({
    article, title, description, url, label: name === "download" ? "Download" : doc.heading,
    modified: article || legal[name] ? undefined : context.release.publishedAt
  })}`;
};
