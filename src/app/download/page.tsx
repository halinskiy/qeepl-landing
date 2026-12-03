import { DocPage, InlineText } from "@/components/docs/DocBody";
import { AppleIcon } from "@/components/icons/AppleIcon";
import { GithubIcon } from "@/components/icons/GithubIcon";
import { JsonLd } from "@/components/seo/JsonLd";
import { withBase } from "@/lib/base-path";
import { DOCS, fill } from "@/lib/doc-content";
import { docGraph, docMetadata } from "@/lib/doc-pages";
import { RELEASES_URL } from "@/lib/release";

const DATA_SOURCE = "src/app/download/page.tsx";

/**
 * Download: requirements, the latest version and how install and updates
 * work. Text: content/pages/download.json; version and DMG from
 * content/release.json. The button goes to /install/, which starts the
 * download, like the one on the home page.
 */
export const metadata = docMetadata("download");

export default function DownloadPage() {
  const doc = DOCS.download;
  return (
    <DocPage
      doc={doc}
      component="DownloadPage"
      source={DATA_SOURCE}
      jsonLd={<JsonLd data={docGraph("download")} />}
      actions={
        <div className="doc-actions" data-component="DownloadCtas" data-source={DATA_SOURCE}>
          <div className="doc-actions__row">
            <a
              href={withBase("/install/")}
              className="cta-pill cta-pill--primary inline-flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 text-[17px] font-medium md:w-auto md:min-w-[260px] md:px-9"
              data-track-event="cta_download_click"
              data-track-source="download_page"
            >
              <AppleIcon size={28} />
              {doc.cta}
            </a>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-pill cta-pill--ghost inline-flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-bg)] px-6 text-[17px] font-medium text-[var(--color-text)] md:w-auto md:min-w-[220px] md:px-9"
              data-track-event="cta_github_click"
              data-track-source="download_page"
            >
              <GithubIcon size={22} />
              {doc.ctaSecondary}
            </a>
          </div>
          {doc.ctaHint && (
            <p className="doc-actions__hint">
              <InlineText text={fill(doc.ctaHint)} />
            </p>
          )}
        </div>
      }
    />
  );
}
