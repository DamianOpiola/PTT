/**
 * Login Component
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ACCOUNT_DELETED_QUERY, FORGOT_PASSWORD_PATH, HTTP_TOO_MANY_REQUESTS } from './authPaths.js';
import { useAuth } from '../../services/authContext';
import Icon from '../../components/Icon';
import PageLayout from '../../components/PageLayout';
import './auth.css';

const HTTP_UNAUTHORIZED = 401;

const ACCOUNT_BENEFITS = [
  ['floppy-disk', 'Zapisuj wyniki', 'Jednym kliknięciem odkładasz tekst i wynik do swojej historii.'],
  ['rotate-right', 'Wracaj do dawnej pracy', 'Otwierasz zapisany tekst w tym samym narzędziu, z tymi samymi opcjami.'],
  ['laptop', 'Na każdym urządzeniu', 'Historia jest na koncie, więc masz ją w pracy, w domu i w telefonie.'],
];

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const accountDeleted = useLocation().search.includes(ACCOUNT_DELETED_QUERY);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      if (status === HTTP_UNAUTHORIZED) {
        setError('Logowanie nie powiodło się. Sprawdź nazwę użytkownika i hasło.');
      } else if (status === HTTP_TOO_MANY_REQUESTS) {
        setError('Za dużo prób logowania. Odczekaj minutę i spróbuj ponownie.');
      } else {
        setError(err.response?.data?.detail || 'Logowanie nie powiodło się. Spróbuj ponownie za chwilę.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
    <div className="auth-container">
      <div className="auth-card">
        <h1>Logowanie</h1>
        <p className="auth-subtitle">Witaj ponownie w PTT</p>

        {accountDeleted && !error && (
          <div className="auth-notice" role="status">
            <Icon name="circle-check" />
            <div>
              <strong>Konto zostało usunięte</strong> razem z zapisaną historią. Narzędzia działają dalej bez logowania.
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Nazwa użytkownika</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Hasło</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <p className="auth-forgot">
            <Link to={FORGOT_PASSWORD_PATH}>Nie pamiętasz hasła?</Link>
          </p>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logowanie…' : 'Zaloguj'}
          </button>
        </form>

        <p className="auth-footer">
          Nie masz konta? <Link to="/register">Załóż je tutaj</Link>
        </p>

        <section className="auth-benefits" aria-labelledby="auth-benefits-title">
          <h2 id="auth-benefits-title">Co daje konto?</h2>
          <ul>
            {ACCOUNT_BENEFITS.map(([icon, title, text]) => (
              <li key={title}>
                <Icon name={icon} />
                <div>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="auth-benefits-note">
            Konto jest darmowe i nieobowiązkowe — wszystkie narzędzia działają bez logowania.
          </p>
        </section>
      </div>
    </div>
    </PageLayout>
  );
}
