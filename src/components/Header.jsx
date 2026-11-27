import { LogOut, Menu, PhoneCall, ShieldHalf, User } from 'lucide-react';
import { NAV_ITEMS } from './Navigation.jsx';

export default function Header({
  session,
  activePage,
  onToggleMobileMenu,
  onNavigate,
  onLogout,
}) {
  const roleMode = session?.role === 'admin' ? 'admin' : 'user';
  const currentMeta = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="header-title">{currentMeta.label}</h1>
          <p className="header-subtitle">{currentMeta.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        {roleMode === 'user' && (
          <button
            type="button"
            className="header-helpline-chip"
            onClick={() => onNavigate('safety-centre')}
            title="View India Cybercrime Helpline 1930 & Reporting Steps"
          >
            <PhoneCall size={14} />
            <span>India Helpline: 1930</span>
          </button>
        )}

        <button
          type="button"
          className={`role-chip-btn ${roleMode === 'admin' ? 'admin-active' : ''}`}
          onClick={() =>
            onNavigate(roleMode === 'admin' ? 'admin-dashboard' : 'profile')
          }
          title={roleMode === 'admin' ? 'Administrator Session' : 'Open User Profile'}
        >
          {roleMode === 'admin' ? <ShieldHalf size={15} /> : <User size={15} />}
          <span>{session?.name}</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onLogout}
          title="Sign out of ScamShield"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
