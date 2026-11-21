export const measurementId = 'G-078VN7XRL3';

export const analyticsSnippet = `<section id="cookie-banner" role="region" aria-labelledby="cookie-banner-title" hidden>
<h2 id="cookie-banner-title">Analytics cookies</h2>
<p>We use Google Analytics cookies to understand how people use ZoeBrick and improve the site. Read our <a href="/privacy/">Privacy &amp; Cookies page</a>.</p>
<div class="cookie-banner-actions">
<button type="button" data-cookie-choice="accepted">Accept</button>
<button type="button" data-cookie-choice="rejected">Reject</button>
</div>
</section>
<script id="zoebrick-analytics">
(() => {
  const measurementId = '${measurementId}';
  const storageKey = 'zoebrick-cookie-consent';
  const disableKey = 'ga-disable-' + measurementId;
  const banner = document.getElementById('cookie-banner');
  let tagRequested = false;
  let settingsButton;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const gtag = window.gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  gtag('set', 'ads_data_redaction', true);
  window[disableKey] = true;

  function enableAnalytics() {
    window[disableKey] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (tagRequested) return;

    tagRequested = true;
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      anonymize_ip: true
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function disableAnalytics() {
    // Disable measurement before updating consent to avoid cookieless hits.
    window[disableKey] = true;
    if (tagRequested) gtag('consent', 'update', { analytics_storage: 'denied' });

    // GA can set its cookies on the current host or a parent domain.
    const names = ['_ga', '_ga_' + measurementId.slice(2)];
    const domainParts = location.hostname.split('.');
    for (const name of names) {
      const expired = name + '=; Max-Age=0; Path=/';
      document.cookie = expired;
      for (let index = 0; index < domainParts.length - 1; index++) {
        document.cookie = expired + '; Domain=' + domainParts.slice(index).join('.');
      }
    }
  }

  function applyChoice(choice) {
    banner.hidden = choice === 'accepted' || choice === 'rejected';
    if (choice === 'accepted') enableAnalytics();
    else if (choice === 'rejected' || tagRequested) disableAnalytics();
  }

  let savedChoice;
  try { savedChoice = localStorage.getItem(storageKey); } catch {}
  applyChoice(savedChoice);

  window.addEventListener('storage', (event) => {
    if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) {
      applyChoice(event.newValue);
    }
  });

  document.addEventListener('click', (event) => {
    const control = event.target.closest('button');
    if (control?.hasAttribute('data-cookie-settings')) {
      settingsButton = control;
      banner.hidden = false;
      banner.querySelector('button').focus();
    } else if (banner.contains(control) && control.hasAttribute('data-cookie-choice')) {
      const choice = control.dataset.cookieChoice;
      try { localStorage.setItem(storageKey, choice); } catch {}
      applyChoice(choice);
      settingsButton?.focus();
      settingsButton = undefined;
    }
  });
})();
</script>`;
