/**
 * High-contrast mode: pure black/white, strong borders, bold focus rings. Independent of light/dark.
 * Follows the system setting ("increase contrast") until the visitor chooses for themselves.
 */
const STORAGE_KEY = 'contrast';
const HIGH = 'high';
const NORMAL = 'normal';
const SYSTEM_QUERY = '(prefers-contrast: more)';

function savedChoice() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === HIGH || saved === NORMAL ? saved : null;
  } catch {
    return null;
  }
}

export function isHighContrast() {
  return (savedChoice() ?? (window.matchMedia(SYSTEM_QUERY).matches ? HIGH : NORMAL)) === HIGH;
}

export function applyContrast() {
  document.documentElement.dataset.contrast = isHighContrast() ? HIGH : NORMAL;
}

export function setHighContrast(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? HIGH : NORMAL);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  document.documentElement.dataset.contrast = enabled ? HIGH : NORMAL;
}

/** Keep following the system setting; returns a function that stops listening. */
export function followSystemContrast() {
  const query = window.matchMedia(SYSTEM_QUERY);
  query.addEventListener('change', applyContrast);
  return () => query.removeEventListener('change', applyContrast);
}
