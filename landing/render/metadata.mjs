import { contentFor, escape } from "./content.mjs";

const origin = "https://qeepl.app";
const image = origin + "/og-image.png";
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
  const { doc, fill } = special[name] ? { doc: special[name], fill: s => s } : contentFor(context, name);
  const title = /\bQeepl\b/.test(doc.title) ? doc.title : doc.title + " | Qeepl";
  const description = fill(doc.description);
  const og = escape(doc.ogTitle);
  const desc = escape(description);
  return `<title>${escape(title)}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="${special[name] ? "noindex" : "index"}, follow">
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
<meta property="og:image:alt" content="Qeepl. Every agent in sight. Terminals and notes on one endless canvas on your Mac.">
<meta property="og:image:type" content="image/png">
<meta name="twitter:image" content="${image}">`}
${special[name] ? "" : schema({
    article, title, description, url, label: name === "download" ? "Download" : doc.heading,
    modified: article ? undefined : context.release.publishedAt
  })}`;
};
