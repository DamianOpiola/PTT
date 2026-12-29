/**
 * Footer Component
 */
import { Link } from 'react-router-dom';
import { reopenConsent } from '../features/consent/consent.js';
import { PRIVACY_PATH } from '../features/privacy/privacyPath.js';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-text">
          Autor:{' '}
          <a
            href="https://github.com/DamianOpi-pl"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            Damian Opioła <i className="fa-brands fa-github"></i>
          </a>
          <span className="footer-separator" aria-hidden="true">·</span>
          <Link to={PRIVACY_PATH} className="footer-link">Polityka prywatności</Link>
          <span className="footer-separator" aria-hidden="true">·</span>
          <button type="button" className="footer-link footer-button" onClick={reopenConsent}>
            Ustawienia cookie
          </button>
        </p>
      </div>
    </footer>
  );
}
