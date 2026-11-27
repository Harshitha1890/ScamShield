import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { loginUser, registerUser } from '../../utils/auth.js';

export default function UserAuthPage({
  mode = 'login',
  redirectNotice = '',
  onSuccess,
  onNavigate,
}) {
  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const session = isRegister
        ? await registerUser({ name, email, password, confirmPassword })
        : await loginUser({ email, password });
      onSuccess(session);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="public-shell">
      <header className="public-topbar">
        <div
          className="public-topbar-brand"
          onClick={() => onNavigate('welcome')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('welcome');
          }}
        >
          <div className="brand-logo" aria-hidden="true">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="brand-title">ScamShield</div>
            <div className="brand-subtitle">User Authentication Portal</div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate('welcome')}
        >
          <ArrowLeft size={15} />
          <span>Back to Welcome</span>
        </button>
      </header>

      <main className="auth-page-body">
        <div className="auth-card">
          <div style={{ marginBottom: '18px' }}>
            <h1 style={{ margin: '0 0 4px', fontSize: '21px', fontWeight: 700, color: '#0f172a' }}>
              {isRegister ? 'Create User Account' : 'User Sign In'}
            </h1>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
              {isRegister
                ? 'Register to scan investment messages/URLs and track your personal reports.'
                : 'Sign in to access your personal scan history, reports, and Safety Centre.'}
            </p>
          </div>

          {redirectNotice && (
            <div className="alert alert-info" style={{ marginBottom: '14px' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{redirectNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md">
            {isRegister && (
              <div>
                <label htmlFor="auth-name" className="field-label">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="input"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="field-label">
                Email Address <span className="required-star">*</span>
              </label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="field-label">
                Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder={
                    isRegister ? 'Min 8 characters with letters & numbers' : 'Enter your password'
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label htmlFor="auth-confirm-password" className="field-label">
                  Confirm Password <span className="required-star">*</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="auth-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    className="input"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn btn-teal" disabled={isSubmitting}>
              {isRegister ? <UserPlus size={17} /> : <LogIn size={17} />}
              <span>
                {isSubmitting
                  ? 'Please wait...'
                  : isRegister
                  ? 'Create User Account'
                  : 'Sign In to User Panel'}
              </span>
            </button>
          </form>

          <div
            style={{
              marginTop: '18px',
              paddingTop: '14px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '13px',
              color: '#475569',
            }}
          >
            <div>
              {isRegister ? 'Already have a user account? ' : "Don't have a user account? "}
              <button
                type="button"
                onClick={() => onNavigate(isRegister ? 'user-login' : 'user-register')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                }}
              >
                {isRegister ? 'Sign In' : 'Register here'}
              </button>
            </div>

            <div>
              Authorized administrator?{' '}
              <button
                type="button"
                onClick={() => onNavigate('admin-login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0f172a',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                }}
              >
                Go to Admin Login
              </button>
            </div>
          </div>

          <div style={{ marginTop: '14px', fontSize: '11.5px', color: '#64748b' }}>
            Local MVP Note: Accounts and salted SHA-256 credential hashes are stored locally in
            this browser’s <code>LocalStorage</code>.
          </div>
        </div>
      </main>
    </div>
  );
}
