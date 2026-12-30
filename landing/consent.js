(() => {
  const key = 'qeepl_consent';
  const banner = document.querySelector('#consent');
  const settings = document.querySelector('.cookie-settings');
  const intro = document.querySelector('#intro');
  const host = location.hostname;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(host);
  let enabled = false;
  let requested = false;
  let choice;
  function read() {
    try { return localStorage.getItem(key) } catch { return null }
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    if (local) {
      const calls = [];
      window.clarity = (...args) => calls.push(args);
      window.clarity.calls = calls;
    } else {
      window.clarity ||= function () {
        (window.clarity.q ||= []).push(arguments);
      };
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.clarity.ms/tag/1011jrtspci';
      document.head.append(tag);
    }
    window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'granted'});
  }

  function withdraw() {
    try {
      window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'denied'});
      window.clarity('consent', false);
    } catch { /* A content blocker can disable the vendor API. */ }
    for (const name of ['_clck','_clsk','CLID','ANONCHK','MR','MUID','SM']) {
      for (const domain of ['', '; domain=' + host, '; domain=.' + host]) {
        try { document.cookie = name + '=; Max-Age=0; path=/' + domain } catch {}
      }
    }
    setTimeout(() => location.reload(), 150);
  }

  function display() {
    const decided = choice === 'accepted' || choice === 'declined';
    banner.hidden = (!requested && decided) || !!(intro && !intro.hidden);
  }

  function apply(next) {
    choice = next;
    requested = false;
    display();
    if (choice === 'accepted') enable();
    else if (enabled) withdraw();
  }

  settings.onclick = () => {
    requested = true;
    display();
    if (!banner.hidden) banner.querySelector('button').focus({preventScroll:true});
  };
  for (const button of banner.querySelectorAll('button')) {
    button.onclick = () => {
      const restore = requested;
      try { localStorage.setItem(key, button.value) } catch {}
      apply(button.value);
      if (restore) settings.focus({preventScroll:true});
    };
  }
  if (intro) new MutationObserver(display).observe(intro, {attributeFilter:['hidden']});
  addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(read());
  });
  addEventListener('pageshow', event => { if (event.persisted) apply(read()) });
  apply(read());
})();
