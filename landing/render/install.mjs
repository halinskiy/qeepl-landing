import { escape, read, releasesUrl } from "./content.mjs";

export default ({ content }) => {
  const email = escape(read(content, "copy").support.email);
  return `<div class="reading-column installer">
  <h1>Install Qeepl</h1>
  <p class="reader-sub" role="status">Use the link below to download Qeepl.</p>
  <p class="manual-link"><a class="manual" data-track-event="install_manual_download_click" href="{{dmgUrl}}" download="{{dmgName}}">Download Qeepl manually</a></p>
  <ol class="install-steps" aria-label="Install steps">
    <li>Open <strong id="asset-name">{{dmgName}}</strong> from your <strong>Downloads</strong> folder.</li>
    <li id="drag-step">Drag <strong>Qeepl</strong> into the <strong>Applications</strong> folder in the window that opens.</li>
    <li>Open Qeepl from your <strong>Applications</strong> folder.</li>
  </ol>
  <p>Stuck? Write to <a href="mailto:${email}" data-track-event="install_help_click">${email}</a></p>
  <section id="whats-new" aria-labelledby="notes-heading" hidden>
    <h2 id="notes-heading" class="type-section">What's new</h2>
    <p class="type-mono">{{version}}</p>
  </section>
  <div class="installer-links">
    <a class="cta secondary" href="${releasesUrl}" target="_blank" rel="noopener noreferrer" data-track-event="install_releases_click">All releases <svg aria-hidden="true"><use href="#out"/></svg></a>
  </div>
  <a class="cta back-home" href="/" data-track-event="install_back_home_click">Back home</a>
</div>`;
};
