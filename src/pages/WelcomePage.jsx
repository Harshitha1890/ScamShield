import {
  ArrowRight,
  Flag,
  Link2,
  LogIn,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  ShieldHalf,
  UserPlus,
} from 'lucide-react';

export default function WelcomePage({ session, onNavigate }) {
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
            <ShieldCheck size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title">ScamShield</div>
            <div className="brand-subtitle">Smart Digital Investment Scam Prevention</div>
          </div>
        </div>

        <div className="public-topbar-actions">
          {session ? (
            <button
              type="button"
              className="btn btn-teal"
              onClick={() =>
                onNavigate(session.role === 'admin' ? 'admin-dashboard' : 'dashboard')
              }
            >
              <span>
                Open {session.role === 'admin' ? 'Admin Console' : 'User Dashboard'}
              </span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <div className="sidebar-status-pill" style={{ marginBottom: 0 }}>
              <span className="status-dot" />
              <span>Offline Heuristic Protection</span>
            </div>
          )}
        </div>
      </header>

      <section className="welcome-hero">
        <div className="welcome-hero-inner">
          <div>
            <div className="sidebar-status-pill" style={{ marginBottom: '12px' }}>
              <ShieldCheck size={13} />
              <span>Proactive Digital Investment Protection</span>
            </div>
            <h1>Detect Investment Scams Before You Transfer Money</h1>
            <p style={{ marginBottom: 0 }}>
              Fraudulent investment groups on Instagram, WhatsApp, and Telegram lure victims with
              guaranteed returns, fake trading apps, and phishing links. ScamShield analyzes
              suspicious pitches and URLs locally, explains every risk indicator, and helps you
              document allegations safely.
            </p>
          </div>

          <div className="welcome-access-card">
            <h2 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
              {session ? 'Active Session' : 'Get Started with ScamShield'}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1' }}>
              {session
                ? `Signed in as ${session.name}. Continue to your workspace.`
                : 'Sign in or create an account to scan suspicious messages and URLs, or use Admin Login for authorized moderation.'}
            </p>

            {session ? (
              <button
                type="button"
                className="btn btn-teal"
                style={{ justifyContent: 'space-between' }}
                onClick={() =>
                  onNavigate(session.role === 'admin' ? 'admin-dashboard' : 'dashboard')
                }
              >
                <span>Go to Workspace</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-teal"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => onNavigate('user-login')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <LogIn size={16} />
                    <span>User Login</span>
                  </span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => onNavigate('user-register')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <UserPlus size={16} />
                    <span>Register</span>
                  </span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => onNavigate('admin-login')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldHalf size={16} />
                    <span>Admin Login</span>
                  </span>
                  <ArrowRight size={16} />
                </button>
                <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                  Administrator access is restricted. Public admin registration is disabled.
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <main className="welcome-body stack-lg">
        <div>
          <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
            How ScamShield Protects Users
          </h2>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            Transparent heuristic scoring, explainable indicators, and India-specific cybercrime
            guidance—running offline in your browser.
          </p>
        </div>

        <div className="two-col-grid">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '8px' }}>
              <MessageSquareWarning size={18} color="#0d9488" />
              <span>Investment Message Detector</span>
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#475569' }}>
              Detects 15 scam indicators including guaranteed returns, double-your-money claims,
              advance withdrawal fees, OTP/credential phishing, and Telegram/WhatsApp VIP invites.
            </p>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '8px' }}>
              <Link2 size={18} color="#2563eb" />
              <span>Offline Heuristic URL Scanner</span>
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#475569' }}>
              Inspects suspicious links for IP hosts, brand typosquatting, URL shorteners, Punycode,
              and high-risk domain patterns without ever opening or fetching the target site.
            </p>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '8px' }}>
              <Flag size={18} color="#d97706" />
              <span>User-Specific Reports & Tracking</span>
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#475569' }}>
              Log suspicious accounts, apps, or URLs with unique reference IDs (
              <code>SS-...</code>), track review status updates, and keep your scan history
              isolated to your account.
            </p>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '8px' }}>
              <ShieldAlert size={18} color="#dc2626" />
              <span>Safety Centre & 1930 Guidance</span>
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#475569' }}>
              Learn how common investment frauds work and follow step-by-step instructions to
              report financial fraud on <strong>cybercrime.gov.in</strong> or Helpline{' '}
              <strong>1930</strong>.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
