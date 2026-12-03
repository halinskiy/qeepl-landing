import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for Qeepl, the canvas for terminals and notes on your Mac, in plain language.",
  alternates: { canonical: "/terms/" },
};

const DATA_SOURCE = "src/app/terms/page.tsx";

const ISSUES_URL = "https://github.com/halinskiy/qeepl-updates/issues";

/**
 * Terms of Use, plain language. Covers the app as it ships: a free
 * download, no account, no payments. Revisit before any paid plan.
 */
export default function TermsPage() {
  return (
    <main data-component="TermsPage" data-source={DATA_SOURCE} className="legal-page">
      <div className="page-container py-16 md:py-24">
        <div className="mx-auto max-w-[1080px]">
          <h1 className="install-page__heading">Terms</h1>
          <p className="install-page__sub">Last updated: 3 December 2026.</p>

          <div className="legal-body">
            <h2>The deal</h2>
            <p>
              You download Qeepl and run it on your Mac. It puts your
              terminals and notes on one canvas. There is no account to
              create and nothing to pay for the download.
            </p>

            <h2>What you run is yours</h2>
            <p>
              Every Qeepl terminal is a real shell with your permissions.
              Claude Code, Codex and any other program you start in it are
              separate products with their own terms and your own
              subscriptions. Qeepl does not review the commands you or your
              agents run, and you are responsible for what they do on your
              Mac and elsewhere.
            </p>

            <h2>Optional connections</h2>
            <p>
              Linking a second Mac, a Telegram bot or note sharing on your
              Cloudflare account are optional. When you turn one on, the
              terms of that service apply to what passes through it. The{" "}
              <Link href="/privacy-policy/">Privacy Policy</Link> explains
              what each one sends.
            </p>

            <h2>Updates</h2>
            <p>
              Qeepl updates itself. A new version installs after a short
              pause in your typing, and your terminals keep running through
              the restart.
            </p>

            <h2>No warranty</h2>
            <p>
              Qeepl is provided as is, without warranty of any kind. To the
              extent the law allows, its developer is not liable for lost
              work, data or damage that comes from using it.
            </p>

            <h2>Questions</h2>
            <p>
              Open an issue at{" "}
              <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                github.com/halinskiy/qeepl-updates
              </a>
              .
            </p>

            <h2>Changes</h2>
            <p>When these terms change, the date at the top of the page changes with them.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
