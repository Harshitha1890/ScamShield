import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import WelcomePage from './pages/WelcomePage.jsx';
import UserAuthPage from './pages/auth/UserAuthPage.jsx';
import AdminLoginPage from './pages/auth/AdminLoginPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MessageScanner from './pages/MessageScanner.jsx';
import URLScanner from './pages/URLScanner.jsx';
import ReportScam from './pages/ReportScam.jsx';
import MyReports from './pages/MyReports.jsx';
import ReportHistory from './pages/ReportHistory.jsx';
import SafetyCentre from './pages/SafetyCentre.jsx';
import PrivacySettings from './pages/PrivacySettings.jsx';
import UserProfile from './pages/UserProfile.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ReportManagement from './pages/admin/ReportManagement.jsx';
import PatternMonitoring from './pages/admin/PatternMonitoring.jsx';
import DetectionManagement from './pages/admin/DetectionManagement.jsx';
import AwarenessManagement from './pages/admin/AwarenessManagement.jsx';
import FeedbackManagement from './pages/admin/FeedbackManagement.jsx';
import {
  authorizeRoute,
  getSession,
  logout as clearSession,
  parseRouteFromHash,
  ROUTE_TO_HASH,
} from './utils/auth.js';
import { getAdminMetrics, getDashboardMetrics } from './utils/storage.js';

function resolveInitialRoute(session) {
  const parsed = parseRouteFromHash(window.location.hash) || 'welcome';
  const authCheck = authorizeRoute(session, parsed);
  if (authCheck.allowed) {
    return { route: parsed, notice: '' };
  }
  const target = authCheck.redirectTo || 'welcome';
  if (typeof window !== 'undefined' && ROUTE_TO_HASH[target]) {
    window.location.hash = ROUTE_TO_HASH[target];
  }
  return { route: target, notice: authCheck.reason || '' };
}

export default function App() {
  const [session, setSession] = useState(() => getSession());
  const [routeState, setRouteState] = useState(() => resolveInitialRoute(getSession()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [metrics, setMetrics] = useState(() => getDashboardMetrics(getSession()?.userId));
  const [adminMetrics, setAdminMetrics] = useState(() => getAdminMetrics());
  const [historyVersion, setHistoryVersion] = useState(0);
  const [reportPrefill, setReportPrefill] = useState(null);

  const activeRoute = routeState.route;
  const routeNotice = routeState.notice;

  const refreshData = useCallback(
    (activeSession = session) => {
      setMetrics(getDashboardMetrics(activeSession?.userId || null));
      setAdminMetrics(getAdminMetrics());
      setHistoryVersion((v) => v + 1);
    },
    [session]
  );

  const navigateTo = useCallback(
    (targetRoute, overrideSession = session) => {
      const check = authorizeRoute(overrideSession, targetRoute);
      const resolved = check.allowed ? targetRoute : check.redirectTo || 'welcome';
      const targetHash = ROUTE_TO_HASH[resolved] || '#/welcome';
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setRouteState({
        route: resolved,
        notice: check.allowed ? '' : check.reason || '',
      });
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [session]
  );

  useEffect(() => {
    const handleHashChange = () => {
      const currentSession = getSession();
      setSession(currentSession);
      const parsed = parseRouteFromHash(window.location.hash);
      const candidate = parsed || 'welcome';
      const check = authorizeRoute(currentSession, candidate);
      if (check.allowed) {
        setRouteState({ route: candidate, notice: '' });
      } else {
        const fallback = check.redirectTo || 'welcome';
        const fallbackHash = ROUTE_TO_HASH[fallback] || '#/welcome';
        if (window.location.hash !== fallbackHash) {
          window.location.hash = fallbackHash;
        }
        setRouteState({ route: fallback, notice: check.reason || '' });
      }
      refreshData(currentSession);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [refreshData]);

  const handleAuthSuccess = (newSession) => {
    setSession(newSession);
    refreshData(newSession);
    const home = newSession.role === 'admin' ? 'admin-dashboard' : 'dashboard';
    navigateTo(home, newSession);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setReportPrefill(null);
    refreshData(null);
    navigateTo('welcome', null);
  };

  const handlePrefillReport = (prefill) => {
    setReportPrefill({ ...prefill, timestamp: Date.now() });
    navigateTo('report-scam');
  };

  // Public routes (Welcome, User Login, User Register, Admin Login)
  if (activeRoute === 'welcome') {
    return <WelcomePage session={session} onNavigate={(r) => navigateTo(r)} />;
  }

  if (activeRoute === 'user-login' || activeRoute === 'user-register') {
    return (
      <UserAuthPage
        mode={activeRoute === 'user-register' ? 'register' : 'login'}
        redirectNotice={routeNotice}
        onSuccess={handleAuthSuccess}
        onNavigate={(r) => navigateTo(r)}
      />
    );
  }

  if (activeRoute === 'admin-login') {
    return (
      <AdminLoginPage
        redirectNotice={routeNotice}
        onSuccess={handleAuthSuccess}
        onNavigate={(r) => navigateTo(r)}
      />
    );
  }

  // Protected App Shell (strictly enforces session + role)
  const renderProtectedPage = () => {
    if (session?.role === 'admin') {
      switch (activeRoute) {
        case 'admin-reports':
          return (
            <ReportManagement historyVersion={historyVersion} onDataChanged={refreshData} />
          );
        case 'admin-patterns':
          return <PatternMonitoring historyVersion={historyVersion} />;
        case 'admin-detection':
          return <DetectionManagement onConfigChanged={refreshData} />;
        case 'admin-awareness':
          return (
            <AwarenessManagement historyVersion={historyVersion} onContentChanged={refreshData} />
          );
        case 'admin-feedback':
          return (
            <FeedbackManagement historyVersion={historyVersion} onFeedbackUpdated={refreshData} />
          );
        case 'admin-dashboard':
        default:
          return <AdminDashboard adminMetrics={adminMetrics} onNavigate={navigateTo} />;
      }
    }

    switch (activeRoute) {
      case 'message-scanner':
        return (
          <MessageScanner
            userId={session?.userId}
            onScanComplete={refreshData}
            onPrefillReport={handlePrefillReport}
          />
        );
      case 'url-scanner':
        return (
          <URLScanner
            userId={session?.userId}
            onScanComplete={refreshData}
            onPrefillReport={handlePrefillReport}
          />
        );
      case 'report-scam':
        return (
          <ReportScam
            userId={session?.userId}
            userName={session?.name}
            prefillData={reportPrefill}
            onReportSubmitted={refreshData}
            onNavigate={navigateTo}
          />
        );
      case 'my-reports':
        return (
          <MyReports
            userId={session?.userId}
            historyVersion={historyVersion}
            onReportsCleared={refreshData}
            onNavigate={navigateTo}
          />
        );
      case 'report-history':
        return (
          <ReportHistory
            userId={session?.userId}
            historyVersion={historyVersion}
            onHistoryCleared={refreshData}
            onNavigate={navigateTo}
          />
        );
      case 'safety-centre':
        return <SafetyCentre historyVersion={historyVersion} />;
      case 'privacy-settings':
        return (
          <PrivacySettings
            userId={session?.userId}
            metrics={metrics}
            onDataChanged={refreshData}
          />
        );
      case 'profile':
        return (
          <UserProfile
            session={session}
            metrics={metrics}
            onSessionUpdated={(updated) => {
              setSession(updated);
              refreshData(updated);
            }}
            onLogout={handleLogout}
          />
        );
      case 'dashboard':
      default:
        return <Dashboard metrics={metrics} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        session={session}
        activePage={activeRoute}
        onNavigate={navigateTo}
        onLogout={handleLogout}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-wrapper">
        <Header
          session={session}
          activePage={activeRoute}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
        <main className="page-content">
          {routeNotice && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '18px' }}>
              <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{routeNotice}</span>
            </div>
          )}
          {renderProtectedPage()}
        </main>
      </div>
    </div>
  );
}
