export default () => `<div id="consent" hidden role="dialog" aria-modal="false" aria-label="Cookies" aria-describedby="consent-body">
  <p id="consent-body">May we use Microsoft Clarity cookies to see how people use this site? Decline and it never loads. <a href="/privacy-policy/">Privacy Policy</a></p>
  <div class="choices">
    <button type="button" class="cta" value="accepted">Accept</button>
    <button type="button" class="cta secondary" value="declined">Decline</button>
  </div>
</div>`;
