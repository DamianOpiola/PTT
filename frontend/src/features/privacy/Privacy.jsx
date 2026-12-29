/**
 * Privacy policy. Written in plain language and kept in step with what the code really does:
 * if the site starts storing or sending something new, this page has to change with it.
 */
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';
import { ACCOUNT_PATH } from '../auth/authPaths.js';
import { reopenConsent } from '../consent/consent.js';
import ContactEmail from './ContactEmail';
import './privacy.css';

const PAGE_TITLE = 'Polityka prywatności · PTT - Powerful Text Transformer';
const UPDATED = '29 grudnia 2026';
const OWNER = 'Damian Opioła';
const OWNER_CONTACT_URL = 'https://github.com/DamianOpiola';

const BROWSER_STORAGE = [
  ['Motyw i wysoki kontrast', 'żeby strona wyglądała tak, jak ją ustawisz'],
  ['Układ pól (widok) i ostatnio używane narzędzie', 'żeby po powrocie wszystko było na swoim miejscu'],
  ['Informacja o przeczytanych nowościach', 'żeby kropka w menu znikała po obejrzeniu zmian'],
  ['Twoja decyzja w sprawie plików cookie', 'żeby nie pytać przy każdej wizycie'],
  ['Dane logowania (token)', 'tylko jeśli się zalogujesz — żeby nie logować się co chwilę'],
];

function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Privacy() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <PageLayout>
      <article className="privacy-page">
        <h1>Polityka prywatności</h1>
        <p className="privacy-updated">Ostatnia zmiana: {UPDATED}</p>

        <section className="privacy-summary" aria-label="W skrócie">
          <h2>W skrócie</h2>
          <ul>
            <li>Tekst, który przetwarzasz, <strong>zostaje w Twojej przeglądarce</strong>. Nie trafia na serwer.</li>
            <li>Konto nie jest potrzebne. Jeśli je założysz, przechowujemy tylko to, co sam zapiszesz.</li>
            <li>Stronę utrzymują reklamy Google. Reklamowe pliki cookie działają tylko za Twoją zgodą.</li>
            <li>
              Decyzję możesz zmienić w każdej chwili:{' '}
              <button type="button" className="privacy-inline-button" onClick={reopenConsent}>
                otwórz ustawienia cookie
              </button>
              .
            </li>
          </ul>
        </section>

        <h2>1. Kto odpowiada za Twoje dane</h2>
        <p>
          Administratorem danych jest {OWNER}, autor strony. Kontakt w sprawach prywatności: <ContactEmail /> (adres
          pokazujemy po kliknięciu, żeby nie zbierały go automaty rozsyłające spam). Możesz też napisać przez{' '}
          <ExternalLink href={OWNER_CONTACT_URL}>profil autora na GitHubie</ExternalLink>.
        </p>

        <h2>2. Tekst, który przetwarzasz</h2>
        <p>
          Wszystkie narzędzia działają lokalnie, w Twojej przeglądarce. Wklejony tekst i otwarte pliki nie są wysyłane
          na serwer ani nikomu udostępniane. Wyjątek jest jeden i zależy od Ciebie: gdy po zalogowaniu klikniesz
          „Zapisz w historii”, tekst wejściowy i wynik zostają zapisane na serwerze na Twoim koncie.
        </p>

        <h2>3. Konto i historia</h2>
        <p>Jeśli założysz konto, przechowujemy:</p>
        <ul>
          <li>
            nazwę użytkownika, adres e-mail (używamy go tylko do wysłania linku, gdy zapomnisz hasła) oraz — jeśli je
            podasz — imię i nazwisko,
          </li>
          <li>hasło w postaci zaszyfrowanego skrótu (nie znamy Twojego hasła),</li>
          <li>wpisy historii, które sam zapiszesz: narzędzie, opcje, tekst wejściowy i wynik.</li>
        </ul>
        <p>
          Podstawą jest wykonanie usługi, o którą prosisz (art. 6 ust. 1 lit. b RODO). Dane trzymamy do czasu
          usunięcia konta. Pojedyncze wpisy historii możesz usuwać samodzielnie na stronie{' '}
          <Link to="/history">Historia</Link>, a całe konto razem z historią — na stronie{' '}
          <Link to={ACCOUNT_PATH}>Twoje konto</Link> (po zalogowaniu). Usunięcie jest natychmiastowe i trwałe.
        </p>

        <h2>4. Co strona zapamiętuje w Twojej przeglądarce</h2>
        <p>
          Poniższe informacje są zapisywane w pamięci przeglądarki (localStorage), nie są wysyłane na serwer i są
          niezbędne do działania strony, więc nie wymagają zgody:
        </p>
        <ul>
          {BROWSER_STORAGE.map(([what, why]) => (
            <li key={what}>
              <strong>{what}</strong> — {why}.
            </li>
          ))}
        </ul>
        <p>Usuniesz je, czyszcząc dane strony w ustawieniach przeglądarki.</p>

        <h2>5. Reklamy Google</h2>
        <p>
          Na stronie mogą być wyświetlane reklamy dostarczane przez Google AdSense (Google Ireland Limited). Google i
          jego partnerzy używają plików cookie i podobnych technologii do wyświetlania reklam, ograniczania liczby ich
          wyświetleń, przeciwdziałania nadużyciom i mierzenia skuteczności.
        </p>
        <ul>
          <li>
            <strong>Jeśli wyrazisz zgodę</strong>, reklamy mogą być dopasowywane do Ciebie na podstawie Twoich wizyt na
            tej i innych stronach (podstawa: zgoda, art. 6 ust. 1 lit. a RODO).
          </li>
          <li>
            <strong>Jeśli wybierzesz „Tylko niezbędne”</strong>, przekazujemy Google sygnał braku zgody: reklamowe pliki
            cookie nie są zapisywane, a reklamy nie są personalizowane.
          </li>
        </ul>
        <p>
          Więcej o tym, jak Google wykorzystuje dane:{' '}
          <ExternalLink href="https://policies.google.com/technologies/partner-sites">
            policies.google.com/technologies/partner-sites
          </ExternalLink>
          . Personalizacją reklam Google możesz też zarządzać na{' '}
          <ExternalLink href="https://adssettings.google.com">adssettings.google.com</ExternalLink>. Dane mogą być
          przekazywane poza Europejski Obszar Gospodarczy na zasadach opisanych przez Google.
        </p>

        <h2>6. Inni odbiorcy danych</h2>
        <ul>
          <li>
            <strong>Dostawca serwera</strong>, na którym działa strona. Jak każdy serwer WWW zapisuje on w dziennikach
            adres IP, czas i adres odwiedzanej podstrony — dla bezpieczeństwa i diagnozowania awarii.
          </li>
          <li>
            <strong>Cloudflare (cdnjs)</strong> — z tej sieci przeglądarka pobiera zestaw ikon. Przy pobieraniu
            Cloudflare widzi Twój adres IP, jak przy każdym połączeniu w internecie.
          </li>
          <li>
            <strong>Dostawca poczty</strong>, przez którego wysyłamy wiadomość z linkiem do ustawienia nowego hasła —
            widzi Twój adres e-mail i treść tej wiadomości.
          </li>
          <li>
            <strong>Google</strong> — w zakresie reklam opisanym wyżej.
          </li>
        </ul>
        <p>Nie sprzedajemy danych i nie prowadzimy własnej analityki śledzącej odwiedzających.</p>

        <h2>7. Twoje prawa</h2>
        <p>
          Masz prawo dostępu do swoich danych, ich poprawienia, usunięcia, ograniczenia przetwarzania i przeniesienia,
          a także prawo sprzeciwu. Zgodę na reklamowe pliki cookie możesz wycofać w dowolnym momencie — nie wpływa to
          na zgodność z prawem tego, co działo się wcześniej. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych
          Osobowych (uodo.gov.pl).
        </p>

        <h2>8. Zmiany</h2>
        <p>
          Gdy strona zacznie robić coś nowego z danymi, zaktualizujemy tę politykę i datę na górze. Jeśli zmieni się
          zakres zgody, zapytamy o nią ponownie.
        </p>

        <p className="privacy-back">
          <Link to="/">← Wróć do narzędzi</Link>
        </p>
      </article>
    </PageLayout>
  );
}
