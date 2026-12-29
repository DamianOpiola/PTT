/**
 * Remembers the newest release this browser has seen, so the menu can point out fresh news.
 * Storage can be unavailable (private mode, strict settings); then the hint simply stays off.
 */
import { LATEST_RELEASE_ID } from './changelogData.js';

const STORAGE_KEY = 'ptt:last-seen-release';
const CHANGE_EVENT = 'ptt:release-seen';

export function hasUnseenRelease() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== LATEST_RELEASE_ID;
  } catch {
    return false;
  }
}

export function markReleaseSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, LATEST_RELEASE_ID);
  } catch {
    // Nothing to remember it in; the page itself still works.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToSeenRelease(onChange) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}
