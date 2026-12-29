/**
 * Cookie question shown before the site can be used. Both answers are equally easy to give.
 * It stays away from the privacy policy page, so the policy can be read before answering.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../components/Icon';
import { PRIVACY_PATH } from '../privacy/privacyPath.js';
import { loadConsent, onConsentReopen, saveConsent } from './consent.js';
import './consent.css';

export default function CookieBanner() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => loadConsent() === null);
  const firstButton = useRef(null);
  const visible = open && pathname !== PRIVACY_PATH;

  useEffect(() => onConsentReopen(() => setOpen(true)), []);

  useEffect(() => {
    if (!visible) return undefined;
    firstButton.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [visible]);

  if (!visible) return null;

  const answer = (adsAllowed) => {
    saveConsent(adsAllowed);
    setOpen(false);
  };

  return (
    <div className="consent-backdrop">
      <div className="consent-dialog" role="dialog" aria-modal="true" aria-labelledby="consent-title">
        <h2 id="consent-title" className="consent-title">
          <Icon name="cookie-bite" />
          Zanim zaczniesz: pliki cookie
        </h2>
        <p className="consent-text">
          Strona zapamiętuje w Twojej przeglądarce ustawienia (motyw, widok, ostatnie narzędzie) i logowanie — to jest
          niezbędne, żeby działała. <strong>Twój tekst nie jest nigdzie wysyłany.</strong>
        </p>
        <p className="consent-text">
          Stronę utrzymują reklamy Google. Za Twoją zgodą Google i jego partnerzy mogą używać plików cookie, żeby
          dopasowywać reklamy i mierzyć ich skuteczność. Bez zgody reklamy nie będą dopasowywane do Ciebie.
        </p>
        <div className="consent-actions">
          <button type="button" className="consent-button" ref={firstButton} onClick={() => answer(false)}>
            Tylko niezbędne
          </button>
          <button type="button" className="consent-button consent-button-accept" onClick={() => answer(true)}>
            Zgadzam się na reklamowe
          </button>
        </div>
        <p className="consent-more">
          Szczegóły i sposób zmiany decyzji: <Link to={PRIVACY_PATH}>Polityka prywatności</Link>
        </p>
      </div>
    </div>
  );
}
