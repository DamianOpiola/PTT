/**
 * A decorative Font Awesome icon. It is hidden from screen readers: the text next to it says what it is.
 */
export default function Icon({ name, className = '' }) {
  return <i className={`fa-solid fa-${name} icon${className ? ` ${className}` : ''}`} aria-hidden="true" />;
}
