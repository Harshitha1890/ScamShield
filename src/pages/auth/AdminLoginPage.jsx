import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  LockKeyhole,
  ShieldHalf,
} from 'lucide-react';
import { DEMO_ADMIN_ACCOUNT, loginAdmin } from '../../utils/auth.js';

export default function AdminLoginPage({ redirectNotice = '', onSuccess, onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const session = await loginAdmin({ email, password });
      onSuccess(session);
    } catch (err) {
      setError(err.message || 'Administrator authentication failed.');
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
            <ShieldHalf size={22} />
          </div>
          <div>
            <div className="brand-title">ScamShield</div>
            <div className="brand-subtitle">Restricted Administrator Portal</div>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: '#0b132b',
                color: '#5eead4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <LockKeyhole size={20} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
                Administrator Sign In
              </h1>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>
                Authorized administrators only · Public registration disabled
              </p>
            </div>
          </div>

          {redirectNotice && (
            <div className="alert alert-warning" style={{ marginBottom: '14px' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{redirectNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md">
            <div>
              <label htmlFor="admin-email" className="field-label">
                Administrator Email <span className="required-star">*</span>
              </label>
              <input
                id="admin-email"
                type="email"
                className="input"
                placeholder="admin@scamshield.local"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="field-label">
                Administrator Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Enter administrator password"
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

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <ShieldHalf size={17} />
              <span>{isSubmitting ? 'Verifying...' : 'Sign In to Admin Console'}</span>
            </button>
          </form>

          <div className="alert alert-info" style={{ marginTop: '16px' }}>
            <Info size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div style={{ fontSize: '12px' }}>
              <strong>Local Demo Admin Credentials:</strong>
              <br />
              Email: <code>{DEMO_ADMIN_ACCOUNT.email}</code> · Password:{' '}
              <code>Admin@2026!</code>
              <br />
              <em>
                Client-side credentials are for local MVP demonstration only; production admin
                authentication must run on a secure backend.
              </em>
            </div>
          </div>

          <div style={{ marginTop: '14px', fontSize: '13px', color: '#475569' }}>
            Looking for the standard User Panel?{' '}
            <button
              type="button"
              onClick={() => onNavigate('user-login')}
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
              User Login
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
