export default () => `<div id="consent" hidden role="dialog" aria-modal="false" aria-labelledby="consent-title" aria-describedby="consent-body">
  <h2 id="consent-title">Help improve this site</h2>
  <p id="consent-body">May we use Microsoft Clarity, which sets cookies, to see how people use this site? Decline and it never loads. The Mac app is unaffected either way.</p>
  <a href="/privacy-policy/">Privacy Policy</a>
  <div class="choices">
    <button type="button" class="cta" value="accepted">Accept</button>
    <button type="button" class="cta secondary" value="declined">Decline</button>
  </div>
</div>`;
