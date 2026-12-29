// Google Consent Mode v2 defaults. Loaded before anything else, as a file and not inline, so the
// Content-Security-Policy can forbid inline scripts. Keep the key and version in step with
// src/features/consent/consent.js.
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
(function () {
  var state = 'denied';
  try {
    var saved = JSON.parse(localStorage.getItem('ptt:consent') || 'null');
    if (saved && saved.version === 1 && saved.ads === true) state = 'granted';
  } catch { /* storage unavailable: stay denied */ }
  gtag('consent', 'default', {
    ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: 'denied',
  });
})();
