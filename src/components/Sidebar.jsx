import { LogOut, ShieldCheck, ShieldHalf, User, X } from 'lucide-react';
import Navigation from './Navigation.jsx';

export default function Sidebar({
  session,
  activePage,
  onNavigate,
  onLogout,
  isOpen,
  onClose,
}) {
  const roleMode = session?.role === 'admin' ? 'admin' : 'user';

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="ScamShield Sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo" aria-hidden="true">
            {roleMode === 'admin' ? (
              <ShieldHalf size={22} strokeWidth={2.2} />
            ) : (
              <ShieldCheck size={22} strokeWidth={2.2} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">ScamShield</div>
            <div className="brand-subtitle">
              {roleMode === 'admin' ? 'Admin Operations Console' : 'Investment Scam Prevention'}
            </div>
          </div>
          {isOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
              style={{
                display: 'inline-flex',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                border: 'none',
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="sidebar-role-box">
          <div className="sidebar-role-label">
            {roleMode === 'admin' ? 'Administrator Session' : 'Authenticated User'}
          </div>
          <div
            className="sidebar-role-value"
            style={{ marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {session?.name}
          </div>
          <div
            style={{
              fontSize: '11.5px',
              color: '#94a3b8',
              marginBottom: '10px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {session?.email}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {roleMode === 'user' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => handleSelect('profile')}
              >
                <User size={13} />
                <span>Profile</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                onClose();
                onLogout();
              }}
            >
              <LogOut size={13} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <Navigation roleMode={roleMode} activePage={activePage} onNavigate={handleSelect} />

        <div className="sidebar-footer">
          <div className="sidebar-status-pill">
            <span className="status-dot" />
            Offline LocalStorage Mode
          </div>
          <div>
            Data is scoped to this browser profile only. No centralized backend or external APIs.
          </div>
        </div>
      </aside>
    </>
  );
}
