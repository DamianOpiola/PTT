/**
 * The visitor's answer to the cookie question, and how it is passed on to Google (Consent Mode v2).
 * index.html sets everything to "denied" before any Google script can run; this module updates it.
 */
const STORAGE_KEY = 'ptt:consent';
const CHANGE_EVENT = 'ptt:consent-change';
const OPEN_EVENT = 'ptt:consent-open';
// Raise when the purposes change, so that everyone is asked again.
export const CONSENT_VERSION = 1;

/** { ads: boolean, version, decidedAt } or null when the visitor has not answered yet. */
export function loadConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return saved && saved.version === CONSENT_VERSION && typeof saved.ads === 'boolean' ? saved : null;
  } catch {
    return null;
  }
}

function googleSignals(adsAllowed) {
  const state = adsAllowed ? 'granted' : 'denied';
  return { ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: 'denied' };
}

export function saveConsent(adsAllowed) {
  const consent = { ads: adsAllowed, version: CONSENT_VERSION, decidedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // Without storage the answer lasts until the page is closed; the question returns next time.
  }
  if (typeof window.gtag === 'function') window.gtag('consent', 'update', googleSignals(adsAllowed));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return consent;
}

/** Ask again, e.g. from the "cookie settings" link in the footer. */
export function reopenConsent() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onConsentReopen(listener) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
