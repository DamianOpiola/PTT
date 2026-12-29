/**
 * "I forgot my password": asks for the e-mail address and sends a reset link to it.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageLayout from '../../components/PageLayout';
import { authAPI } from '../../services/api';
import { HTTP_TOO_MANY_REQUESTS, serverReasons } from './authPaths.js';
import './auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      if (err.response?.status === HTTP_TOO_MANY_REQUESTS) {
        setError('Za dużo próśb z tego adresu. Spróbuj ponownie za godzinę.');
      } else {
        setError(serverReasons(err.response) ?? 'Nie udało się wysłać prośby. Spróbuj ponownie za chwilę.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="auth-container">
        <div className="auth-card">
          <h1>Nowe hasło</h1>
          <p className="auth-subtitle">Podaj adres e-mail z rejestracji</p>

          {error && <div className="error-message">{error}</div>}

          {sent ? (
            <div className="auth-notice" role="status">
              <Icon name="envelope-circle-check" />
              <div>
                <strong>Sprawdź pocztę.</strong> Jeśli konto z adresem {email} istnieje, wysłaliśmy na niego link do
                ustawienia nowego hasła. Link działa przez godzinę. Zajrzyj też do folderu ze spamem.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="email">Adres e-mail</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Wysyłanie…' : 'Wyślij link'}
              </button>
            </form>
          )}

          <p className="auth-footer">
            <Link to="/login">Wróć do logowania</Link>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
