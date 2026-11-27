import {
  Activity,
  BarChart3,
  BookOpenCheck,
  ClipboardList,
  FileCheck2,
  Flag,
  History,
  LayoutDashboard,
  Link2,
  MessageSquareHeart,
  MessageSquareWarning,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  User,
} from 'lucide-react';

export const USER_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'User Dashboard',
    subtitle: 'Overview of local scan activity, risk detections & reports',
    icon: LayoutDashboard,
  },
  {
    id: 'message-scanner',
    label: 'Message Scanner',
    subtitle: 'Analyze suspicious WhatsApp, Telegram, SMS & Instagram investment pitches',
    icon: MessageSquareWarning,
  },
  {
    id: 'url-scanner',
    label: 'URL Scanner',
    subtitle: 'Inspect suspicious investment website links via offline heuristic checks',
    icon: Link2,
  },
  {
    id: 'report-scam',
    label: 'Report Scam',
    subtitle: 'Log suspicious investment messages, URLs, accounts, or apps locally',
    icon: Flag,
  },
  {
    id: 'my-reports',
    label: 'My Reports',
    subtitle: 'Track submitted report reference IDs, status updates & review notes',
    icon: FileCheck2,
  },
  {
    id: 'report-history',
    label: 'Scan History',
    subtitle: 'Review, search, filter, or clear your message and URL scan results',
    icon: History,
  },
  {
    id: 'safety-centre',
    label: 'Safety Centre',
    subtitle: 'Scam awareness guides and India cybercrime reporting steps (1930)',
    icon: ShieldAlert,
  },
  {
    id: 'privacy-settings',
    label: 'Privacy & Settings',
    subtitle: 'LocalStorage privacy boundaries, detection limits & data controls',
    icon: Settings2,
  },
  {
    id: 'profile',
    label: 'My Profile',
    subtitle: 'Manage your user account details and session',
    icon: User,
  },
];

export const ADMIN_NAV_ITEMS = [
  {
    id: 'admin-dashboard',
    label: 'Admin Dashboard',
    subtitle: 'Real-time operational overview from browser-stored scans & reports',
    icon: BarChart3,
  },
  {
    id: 'admin-reports',
    label: 'Report Management',
    subtitle: 'Review user-submitted allegations, update status, add notes & export CSV',
    icon: ClipboardList,
  },
  {
    id: 'admin-patterns',
    label: 'Pattern Monitoring',
    subtitle: 'Monitor repeated suspicious URLs, accounts & recurring scam phrases',
    icon: Activity,
  },
  {
    id: 'admin-detection',
    label: 'Detection Rules',
    subtitle: 'Configure message and URL heuristic rule weights and active checks',
    icon: SlidersHorizontal,
  },
  {
    id: 'admin-awareness',
    label: 'Awareness Content',
    subtitle: 'Create, edit, publish, or unpublish Safety Centre educational articles',
    icon: BookOpenCheck,
  },
  {
    id: 'admin-feedback',
    label: 'User Feedback',
    subtitle: 'Review user-submitted false-positive reports and update review status',
    icon: MessageSquareHeart,
  },
];

// Export combined metadata lookup for Header
export const NAV_ITEMS = [...USER_NAV_ITEMS, ...ADMIN_NAV_ITEMS];

export default function Navigation({ roleMode, activePage, onNavigate }) {
  const items = roleMode === 'admin' ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS;
  const sectionTitle = roleMode === 'admin' ? 'Admin Console' : 'User Security Tools';

  return (
    <nav className="sidebar-nav" aria-label="Primary Navigation">
      <div className="nav-section-label">{sectionTitle}</div>
      <ul className="nav-list">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`nav-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
