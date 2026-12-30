import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/JsonLd";
import { copy } from "@/content/copy";
import { pageMeta } from "@/lib/page-meta";
import { pageGraph } from "@/lib/structured-data";

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "What the Qeepl Mac app and this site send, and what stays on your Mac. Never window titles, file paths, clipboard or keystrokes; site analytics only after you accept.";

export const metadata: Metadata = pageMeta({
  path: "/privacy-policy/",
  title: TITLE,
  description: DESCRIPTION,
  ogTitle: "Qeepl Privacy Policy",
});

const DATA_SOURCE = "src/app/privacy-policy/page.tsx";

const EMAIL = copy.support.email;

/**
 * Privacy Policy. Two surfaces: the Qeepl Mac app and this static site.
 * Facts come from the app's telemetry, remote and sharing docs; update
 * this page whenever a new kind of data leaves the Mac or site analytics
 * are switched on.
 */
export default function PrivacyPolicyPage() {
  return (
    <main
      data-component="PrivacyPolicyPage"
      data-source={DATA_SOURCE}
      className="legal-page"
    >
      <JsonLd data={pageGraph("privacy", { title: `${TITLE} | Qeepl`, description: DESCRIPTION })} />
      <div className="page-container py-16 md:py-24">
        <div className="mx-auto max-w-[1080px]">
          <h1 className="install-page__heading">Privacy Policy</h1>
          <p className="install-page__sub">Last updated: 30 December 2026.</p>

          <div className="legal-body">
            <h2>Who runs Qeepl</h2>
            <p>
              Qeepl is a Mac app and this website, made by an independent
              developer. For any privacy question or request, write to{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>

            <h2>The Mac app</h2>

            <h3>What stays on your Mac</h3>
            <ul>
              <li>
                Your terminals and everything in them, your notes, settings
                and profiles. Qeepl keeps them under{" "}
                <code>~/Library/Application Support/Qeepl/</code> and its log
                under <code>~/Library/Logs/Qeepl/</code>.
              </li>
              <li>
                There is no Qeepl account. Nothing you type or read in Qeepl
                goes to a Qeepl server, apart from window pictures for the
                Telegram map described below, which you turn on yourself.
              </li>
            </ul>

            <h3>Diagnostics and usage statistics</h3>
            <p>
              Qeepl sends diagnostics so its developer can find and fix
              crashes, and usage statistics to see how the app is used. Both
              are numbers and short technical facts, never your content:
            </p>
            <ul>
              <li>
                <strong>Sent:</strong> when the app starts and quits, how
                many windows of each kind are open, the zoom level, how long
                things take and whether they worked (updates, connections
                between Macs), error messages and crash reports with a short
                trail of the last app events, the app version, a random
                install ID, the Mac model, macOS version, processor,
                memory, number of cores, displays, language setting and
                light or dark appearance.
              </li>
              <li>
                <strong>Usage statistics:</strong> how long Qeepl is in front
                and how much of that time you use it, how many agents are
                open and working at once, how long each agent works, how
                often agents ask you something and how fast you answer, and
                how many tokens the agents report, by agent and model. Turn
                them off in Settings &gt; Privacy &gt; Share Usage
                Statistics; diagnostics stay on.
              </li>
              <li>
                <strong>The Mac&apos;s name.</strong> Diagnostics include
                your Mac&apos;s network name, used to tell two linked Macs
                apart. Mac names often contain a first name; you can change
                yours in System Settings &gt; General &gt; Sharing.
              </li>
              <li>
                <strong>Never sent:</strong> window titles, file paths, what
                is in your terminals or notes, prompts and answers, the
                clipboard and keystrokes.
              </li>
            </ul>
            <p>
              Diagnostics and usage statistics go to a server run by the
              developer on Cloudflare. They are used only to make Qeepl work better and
              are not sold or shared for advertising.
            </p>

            <h3>Updates</h3>
            <p>
              Qeepl checks for new versions in its public release feed on
              GitHub and downloads them from there. GitHub sees the request
              like any other download.
            </p>

            <h3>Qeepl Pro</h3>
            <p>
              When you activate a Pro license key, Qeepl sends the key and
              its random install ID to license.qeepl.app, a server run by
              the developer on Cloudflare, which signs the license for up to
              three Macs. Purchases go through Paddle, which acts as the
              reseller and handles payment under its own privacy notice; we
              receive the order&apos;s email address to issue and restore
              your license.
            </p>

            <h3>The agents you run</h3>
            <p>
              Claude Code, Codex, Gemini, Kimi and anything else you start
              in a Qeepl terminal are separate programs. They talk to their
              own services under their own terms, with your own accounts.
              Qeepl does not send your work to them; it gives them a window.
            </p>

            <h3>Features that send data only when you turn them on</h3>
            <ul>
              <li>
                <strong>Two Macs.</strong> When you connect a second Mac,
                windows, typing and notes travel directly between your two
                Macs, over your local network or a Tailscale network you set
                up, encrypted with a key only those two Macs share. They do
                not pass through any Qeepl server.
              </li>
              <li>
                <strong>Telegram bot.</strong> You create your own bot and
                paste its token into Qeepl. When an agent waits for you and
                you are away, the bot sends you the waiting window&apos;s
                name and its question, or a poll from a note, and your
                reply comes back the same way. These messages pass through
                Telegram under Telegram&apos;s terms. The bot&apos;s Map
                button opens a page on map.qeepl.app, a server run by the
                developer on Cloudflare: while it is open, your Mac sends it
                the layout of your windows and small pictures of them. Only
                the bot&apos;s owner can open it, and the pictures are
                dropped after 10 minutes.
              </li>
              <li>
                <strong>Shared notes.</strong> Share Note publishes a note as
                a web page on your own Cloudflare account, with a token you
                paste into Qeepl once. Anyone with the
                link can read it while it is shared, and comments left on
                the page come back into the note. Stop sharing to take the
                page down.
              </li>
            </ul>

            <h2>This website</h2>
            <ul>
              <li>
                The site is a set of static pages served by GitHub Pages.
                Fonts and images are served from the site itself. There are
                no advertising scripts.
              </li>
              <li>
                <strong>Analytics, only if you accept.</strong> When you
                click Accept in the cookie banner, the site loads Microsoft
                Clarity to see how pages are used: clicks, scrolling and
                mouse movement recorded as session replays and heatmaps, the
                pages you open, your device and browser, and an approximate
                location from your IP address. Clarity masks what you type.
                It sets its own cookies, such as <code>_clck</code> (kept for
                a year) and <code>_clsk</code> (kept for a day), to join page
                views into one visit. Until you accept, Clarity does not load
                and no cookies are set. To change your choice, use the cookie
                button in the bottom left corner; Decline erases
                Clarity&apos;s cookies. Microsoft handles this data as
                described in the{" "}
                <a href="https://privacy.microsoft.com/privacystatement">
                  Microsoft Privacy Statement
                </a>
                .
              </li>
              <li>
                The Download button asks the GitHub API for the latest
                release from your browser, then downloads the file from
                GitHub.
              </li>
              <li>
                GitHub, as the host, receives your IP address and browser
                details with every request, as described in its own privacy
                statement.
              </li>
            </ul>

            <h2>Your rights</h2>
            <p>
              Diagnostics and usage statistics are tied to a random install
              ID, not to your name or email. If you are in the EU or UK you can ask what we hold
              about your install and ask us to delete it: write to{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we will tell you
              how to find your install ID. You can also complain to your
              local data protection authority.
            </p>

            <h2>Changes</h2>
            <p>
              When this policy changes, the date at the top of the page
              changes with it.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
