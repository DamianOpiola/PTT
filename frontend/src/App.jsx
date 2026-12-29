/**
 * Main App Component
 */
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/authContext';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import Account from './features/auth/Account';
import ForgotPassword from './features/auth/ForgotPassword';
import ResetPassword from './features/auth/ResetPassword';
import { ACCOUNT_PATH, FORGOT_PASSWORD_PATH, RESET_PASSWORD_PATH } from './features/auth/authPaths.js';
import Transform from './features/transform/Transform';
import Help from './features/help/Help';
import Changelog from './features/changelog/Changelog';
import CookieBanner from './features/consent/CookieBanner';
import Privacy from './features/privacy/Privacy';
import { PRIVACY_PATH } from './features/privacy/privacyPath.js';
import History from './features/history/History';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { applyContrast, followSystemContrast } from './components/contrast.js';
import './App.css';

// Protected Route component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading">Wczytywanie…</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
}

// Public Route component (redirect if logged in)
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading">Wczytywanie…</div>;
  }

  return !isAuthenticated ? children : <Navigate to="/" />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path={FORGOT_PASSWORD_PATH}
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />
        {/* Opened from an e-mail link, logged in or not */}
        <Route path={RESET_PASSWORD_PATH} element={<ResetPassword />} />
        <Route
          path={ACCOUNT_PATH}
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        {/* Transform page is public - no login required */}
        <Route
          path="/"
          element={<Transform />}
        />
        {/* Help page is public - no login required */}
        <Route path="/help" element={<Help />} />
        <Route path="/nowosci" element={<Changelog />} />
        <Route path={PRIVACY_PATH} element={<Privacy />} />
        {/* History requires authentication */}
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer />
      <CookieBanner />
    </BrowserRouter>
  );
}

function App() {
  useEffect(() => {
    applyContrast();
    return followSystemContrast();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    document.documentElement.dataset.theme = saved ?? (mediaQuery.matches ? 'dark' : 'light');
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
