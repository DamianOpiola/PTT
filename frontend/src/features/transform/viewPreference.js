/**
 * How the text and the result are laid out, remembered between visits.
 */
export const VIEWS = Object.freeze([
  { id: 'split', label: 'Obok siebie', hint: 'Tekst i wynik obok siebie' },
  { id: 'stacked', label: 'Jeden pod drugim', hint: 'Tekst na górze, wynik pod nim — na całą szerokość' },
  { id: 'input', label: 'Przed', hint: 'Tylko Twój tekst' },
  { id: 'output', label: 'Po', hint: 'Tylko wynik' },
]);

export const DEFAULT_VIEW = 'split';
const STORAGE_KEY = 'ptt:pane-view';
const isView = (id) => VIEWS.some((view) => view.id === id);

export function loadView() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isView(saved) ? saved : DEFAULT_VIEW;
  } catch {
    return DEFAULT_VIEW;
  }
}

export function rememberView(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts until the page is closed.
  }
}

/** With nothing to process there is no result to look at, so "result only" shows the text box. */
export function effectiveView(view, hasText) {
  return view === 'output' && !hasText ? 'input' : view;
}
