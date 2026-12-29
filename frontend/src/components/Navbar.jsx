/**
 * Navigation Bar Component
 */
import { useState, useEffect, useSyncExternalStore } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { hasUnseenRelease, subscribeToSeenRelease } from '../features/changelog/seenRelease.js';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const hasNews = useSyncExternalStore(subscribeToSeenRelease, hasUnseenRelease);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setIsDark(!isDark);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        setIsDark(e.matches);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          PTT - Powerful Text Transformer
        </Link>

        <div className="navbar-menu">
          <button
            className="btn-theme-toggle"
            onClick={toggleTheme}
            title={isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
            aria-label={isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
          >
            {isDark ? '☀' : '☾'}
          </button>
          <Link to="/help" className="navbar-link">Pomoc</Link>
          <Link to="/nowosci" className="navbar-link navbar-link-news">
            Nowości
            {hasNews && <span className="navbar-news-dot" title="Jest coś nowego" aria-label="jest coś nowego" />}
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/" className="navbar-link">
                Narzędzia
              </Link>
              <Link to="/history" className="navbar-link">
                Historia
              </Link>
              <span className="navbar-user">
                Cześć, {user?.username}
              </span>
              <button onClick={handleLogout} className="navbar-btn">
                <span>Wyloguj</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Zaloguj
              </Link>
              <Link to="/register" className="navbar-link">
                Załóż konto
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
