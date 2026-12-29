/**
 * "What's new" page: a timeline of changes, each with a way to try it straight away.
 */
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageLayout from '../../components/PageLayout';
import { OPERATIONS, getOperation } from '../transform/engine/registry.js';
import { KINDS, RELEASES } from './changelogData.js';
import { markReleaseSeen } from './seenRelease.js';
import './changelog.css';

const PAGE_TITLE = 'Nowości · PTT - Powerful Text Transformer';
const KIND_ICONS = { new: 'star', better: 'arrow-trend-up', fix: 'wrench' };
const DATE_FORMAT = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

function formatDate(isoDate) {
  return DATE_FORMAT.format(new Date(`${isoDate}T12:00:00`));
}

function itemLink(item) {
  const operation = item.tool ? getOperation(item.tool) : null;
  if (operation) {
    return { to: `/?tool=${operation.name}`, label: `Wypróbuj: ${operation.label}` };
  }
  return item.to ? { to: item.to, label: item.linkLabel ?? 'Zobacz' } : null;
}

function ChangeItem({ item }) {
  const link = itemLink(item);
  return (
    <li className="change-item">
      <span className={`change-kind change-kind-${item.kind}`}><Icon name={KIND_ICONS[item.kind]} />{KINDS[item.kind]}</span>
      <div className="change-body">
        <h3 className="change-title">{item.title}</h3>
        <p className="change-text">{item.text}</p>
        {link && (
          <Link to={link.to} className="change-link">
            {link.label} <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </li>
  );
}

function Release({ release, isLatest }) {
  return (
    <li className={`release${isLatest ? ' release-latest' : ''}`}>
      <div className="release-marker" aria-hidden="true" />
      <article className="release-card">
        <header className="release-header">
          <p className="release-date">
            <time dateTime={release.date}>{formatDate(release.date)}</time>
            {isLatest && <span className="release-badge">Najnowsze</span>}
          </p>
          <h2 className="release-title">{release.title}</h2>
          <p className="release-summary">{release.summary}</p>
        </header>
        <ul className="change-list">
          {release.items.map((item) => (
            <ChangeItem key={item.title} item={item} />
          ))}
        </ul>
      </article>
    </li>
  );
}

export default function Changelog() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    markReleaseSeen();
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <PageLayout>
      <div className="changelog-page">
        <header className="changelog-hero">
          <p className="changelog-eyebrow">Nowości</p>
          <h1>Co nowego w PTT</h1>
          <p className="changelog-lead">
            Tu zapisujemy wszystko, co się zmienia: nowe narzędzia, ulepszenia i naprawione błędy. Przy większości
            pozycji jest przycisk, którym od razu sprawdzisz zmianę na gotowym przykładzie.
          </p>
          <ul className="changelog-facts">
            <li><strong>{OPERATIONS.length}</strong> narzędzi</li>
            <li>działa <strong>w przeglądarce</strong></li>
            <li><strong>bez</strong> zakładania konta</li>
          </ul>
          <Link to="/" className="changelog-cta">
            Wypróbuj na swoim tekście <span aria-hidden="true">→</span>
          </Link>
        </header>

        <ol className="release-list">
          {RELEASES.map((release, index) => (
            <Release key={release.id} release={release} isLatest={index === 0} />
          ))}
        </ol>

        <footer className="changelog-outro">
          <p>To już wszystko — na razie. Najlepiej sprawdzić samemu:</p>
          <Link to="/" className="changelog-cta">
            Wklej tekst i zobacz wynik <span aria-hidden="true">→</span>
          </Link>
        </footer>
      </div>
    </PageLayout>
  );
}
