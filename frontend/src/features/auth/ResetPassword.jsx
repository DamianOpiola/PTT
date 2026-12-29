/**
 * Opened from the link in the reset e-mail: sets a new password.
 */
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageLayout from '../../components/PageLayout';
import { authAPI } from '../../services/api';
import { FORGOT_PASSWORD_PATH, HTTP_TOO_MANY_REQUESTS, serverReasons } from './authPaths.js';
import './auth.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid');
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== password2) {
      setError('Hasła nie są takie same.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authAPI.confirmPasswordReset({ uid, token, password, password2 });
      setDone(true);
    } catch (err) {
      if (err.response?.status === HTTP_TOO_MANY_REQUESTS) {
        setError('Za dużo prób. Odczekaj kilka minut i spróbuj ponownie.');
      } else {
        setError(serverReasons(err.response) ?? 'Nie udało się zmienić hasła. Spróbuj ponownie za chwilę.');
      }
    } finally {
      setLoading(false);
    }
  };

  const linkIncomplete = !uid || !token;

  return (
    <PageLayout>
      <div className="auth-container">
        <div className="auth-card">
          <h1>Nowe hasło</h1>
          <p className="auth-subtitle">Ustaw hasło, którym będziesz się logować</p>

          {error && <div className="error-message">{error}</div>}

          {done && (
            <div className="auth-notice" role="status">
              <Icon name="circle-check" />
              <div>
                <strong>Hasło zostało zmienione.</strong> Na innych urządzeniach trzeba będzie zalogować się ponownie.
              </div>
            </div>
          )}

          {linkIncomplete && !done && (
            <div className="error-message">
              Ten link jest niepełny. Otwórz go jeszcze raz z wiadomości e-mail albo poproś o nowy.
            </div>
          )}

          {!done && !linkIncomplete && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="password">Nowe hasło</label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="password2">Powtórz nowe hasło</label>
                <input
                  type="password"
                  id="password2"
                  value={password2}
                  onChange={(event) => setPassword2(event.target.value)}
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Zapisywanie…' : 'Ustaw hasło'}
              </button>
            </form>
          )}

          <p className="auth-footer">
            {done ? <Link to="/login">Przejdź do logowania</Link> : <Link to={FORGOT_PASSWORD_PATH}>Poproś o nowy link</Link>}
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
