/**
 * Segmented control that chooses how the text and the result are shown.
 */
import { VIEWS } from './viewPreference.js';

// Tiny diagrams of each layout: [x, y, width, height, filled] in a 16x12 box.
const DIAGRAMS = {
  split: [[1, 1, 6, 10, false], [9, 1, 6, 10, true]],
  stacked: [[1, 1, 14, 4, false], [1, 7, 14, 4, true]],
  input: [[1, 1, 14, 10, false]],
  output: [[1, 1, 14, 10, true]],
};

function Diagram({ id }) {
  return (
    <svg className="view-icon" viewBox="0 0 16 12" width="16" height="12" aria-hidden="true">
      {DIAGRAMS[id].map(([x, y, width, height, filled]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={width}
          height={height}
          rx="1.5"
          fill={filled ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

export default function ViewSwitcher({ view, onChange }) {
  return (
    <div className="view-switcher" role="group" aria-label="Widok">
      <span className="view-switcher-label">Widok</span>
      {VIEWS.map(({ id, label, hint }) => (
        <button
          type="button"
          key={id}
          className={`view-option${view === id ? ' active' : ''}`}
          aria-pressed={view === id}
          title={hint}
          onClick={() => onChange(id)}
        >
          <Diagram id={id} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
