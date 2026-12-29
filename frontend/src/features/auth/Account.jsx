/**
 * "Your account": what is stored, and deleting the account for good.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageLayout from '../../components/PageLayout';
import { authAPI } from '../../services/api';
import { useAuth } from '../../services/authContext';
import { PRIVACY_PATH } from '../privacy/privacyPath.js';
import { ACCOUNT_DELETED_QUERY, HTTP_TOO_MANY_REQUESTS, serverReasons } from './authPaths.js';
import './auth.css';

export default function Account() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDelete = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.deleteAccount(password);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      // A full reload: nothing of the deleted account stays in memory.
      window.location.assign(`/login?${ACCOUNT_DELETED_QUERY}`);
    } catch (err) {
      if (err.response?.status === HTTP_TOO_MANY_REQUESTS) {
        setError('Za dużo prób. Spróbuj ponownie za godzinę.');
      } else {
        setError(serverReasons(err.response) ?? 'Nie udało się usunąć konta. Spróbuj ponownie za chwilę.');
      }
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="auth-container">
        <div className="auth-card">
          <h1>Twoje konto</h1>
          <p className="auth-subtitle">Co o Tobie przechowujemy</p>

          <dl className="account-facts">
            <dt>Nazwa użytkownika</dt>
            <dd>{user?.username}</dd>
            <dt>Adres e-mail</dt>
            <dd>{user?.email || '—'}</dd>
          </dl>
          <p className="auth-footer account-links">
            <Link to="/history">Twoja historia</Link> · <Link to={PRIVACY_PATH}>Polityka prywatności</Link>
          </p>

          <section className="account-danger" aria-labelledby="account-delete-title">
            <h2 id="account-delete-title">
              <Icon name="triangle-exclamation" />
              Usuń konto
            </h2>
            <p>
              Usuniemy konto razem z całą zapisaną historią. Tego nie da się cofnąć. Narzędzia nadal będą działać bez
              logowania.
            </p>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleDelete}>
              <div className="form-group">
                <label htmlFor="delete-password">Potwierdź hasłem</label>
                <input
                  type="password"
                  id="delete-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />
              </div>
              <label className="account-confirm">
                <input
                  type="checkbox"
                  checked={understood}
                  onChange={(event) => setUnderstood(event.target.checked)}
                  disabled={loading}
                />
                <span>Rozumiem, że konto i historia zostaną trwale usunięte.</span>
              </label>
              <button type="submit" className="btn-danger" disabled={loading || !understood || password === ''}>
                {loading ? 'Usuwanie…' : 'Usuń konto na zawsze'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </PageLayout>
  );
}
