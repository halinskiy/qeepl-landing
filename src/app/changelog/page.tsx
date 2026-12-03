import { DocPage, InlineText } from "@/components/docs/DocBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { changelogMonths } from "@/lib/changelog";
import { DOCS } from "@/lib/doc-content";
import { docGraph, docMetadata } from "@/lib/doc-pages";

/**
 * Changelog: releases with English notes, newest first, by month. The
 * notes come from content/changelog.json (scripts/build-changelog.mjs,
 * run with `npm run changelog`), the intro from
 * content/pages/changelog.json.
 */
export const metadata = docMetadata("changelog");

export default function ChangelogPage() {
  return (
    <DocPage
      doc={DOCS.changelog}
      component="ChangelogPage"
      source="src/app/changelog/page.tsx"
      jsonLd={<JsonLd data={docGraph("changelog")} />}
    >
      {changelogMonths().map((month) => (
        <section key={month.key} aria-labelledby={`m-${month.key}`}>
          <h2 id={`m-${month.key}`}>{month.label}</h2>
          {month.releases.map((r) => (
            <div key={r.version} className="doc-release">
              <h3 id={r.anchor}>
                {r.version}
                {r.date && (
                  <time className="doc-release__date" dateTime={r.isoDay ?? undefined}>
                    {r.date}
                  </time>
                )}
              </h3>
              <ul>
                {r.items.map((item, i) => (
                  <li key={i}>
                    <InlineText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </DocPage>
  );
}
