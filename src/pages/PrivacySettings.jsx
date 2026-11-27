import { useState } from 'react';
import { CheckCircle2, Database, Info, ShieldCheck, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  clearAllHistory,
  clearScanHistoryOnly,
  clearUserReportsOnly,
} from '../utils/storage.js';

export default function PrivacySettings({ userId = null, metrics, onDataChanged }) {
  const [confirmScope, setConfirmScope] = useState(null);
  const [notice, setNotice] = useState('');

  const handleConfirmAction = () => {
    if (confirmScope === 'scans') {
      clearScanHistoryOnly(userId);
      setNotice('Your scan history has been cleared from browser LocalStorage.');
    } else if (confirmScope === 'reports') {
      clearUserReportsOnly(userId);
      setNotice('Your submitted reports have been cleared from browser LocalStorage.');
    } else if (confirmScope === 'all') {
      clearAllHistory(userId);
      setNotice('All of your personal scans and reports have been cleared from LocalStorage.');
    }
    setConfirmScope(null);
    onDataChanged();
  };

  const modalCopy = {
    scans: {
      title: 'Clear Your Scan History?',
      message:
        'Removes all message scans and URL scans linked to your account. Your submitted scam reports remain preserved.',
    },
    reports: {
      title: 'Clear Your Submitted Reports?',
      message: 'Removes all scam reports linked to your user account from this browser.',
    },
    all: {
      title: 'Clear All Your Scans & Reports?',
      message:
        'Permanently removes all message scans, URL scans, and submitted reports belonging to your account.',
    },
  };

  return (
    <div className="stack-lg">
      {notice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ShieldCheck size={18} color="#0d9488" />
              <span>Privacy & LocalStorage Architecture</span>
            </h2>
            <p className="card-subtitle">
              How ScamShield isolates user accounts and processes your data locally.
            </p>
          </div>
        </div>

        <div className="stack-md">
          <div className="alert alert-info">
            <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>100% Client-Side Processing:</strong> Message analysis and URL inspection run
              locally inside your browser. ScamShield does not upload messages, open submitted links,
              or transmit reports to external servers or government portals.
            </div>
          </div>

          <ul className="bullet-list">
            <li>
              <strong>User-Scoped Access:</strong> Scan history and reports created while signed in
              are filtered by your account ID so other local user accounts cannot view or delete
              your records.
            </li>
            <li>
              <strong>Browser-Scoped Storage:</strong> Accounts, salted SHA-256 password hashes,
              scans, and reports live in this browser’s <code>LocalStorage</code>. Production
              multi-device authentication requires a secure backend.
            </li>
            <li>
              <strong>Official Cybercrime Reporting:</strong> For real financial fraud in India,
              always report directly via{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#2563eb', fontWeight: 600 }}
              >
                cybercrime.gov.in
              </a>{' '}
              or call <strong>1930</strong>.
            </li>
          </ul>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Detection Engine Limitations</h2>
            <p className="card-subtitle">
              Important boundaries to understand when interpreting ScamShield scores.
            </p>
          </div>
        </div>

        <ul className="bullet-list">
          <li>
            <strong>Heuristic Risk Indicators Only:</strong> Scores (0–100) measure structural and
            linguistic patterns—not verified probabilities of fraud.
          </li>
          <li>
            <strong>No Live Threat Intelligence:</strong> URL Scanner cannot check domain WHOIS age,
            SSL certificate ownership, or live phishing blocklists.
          </li>
          <li>
            <strong>HTTPS Does Not Equal Legitimacy:</strong> Fraudulent websites routinely use valid
            HTTPS certificates; always verify SEBI/RBI registrations independently.
          </li>
        </ul>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Database size={18} color="#2563eb" />
              <span>Manage Your Personal Data</span>
            </h2>
            <p className="card-subtitle">
              Currently storing {metrics.totalScans} scan(s) and {metrics.totalReports} report(s) for
              your account.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={metrics.totalScans === 0}
            onClick={() => setConfirmScope('scans')}
          >
            <Trash2 size={15} />
            <span>Clear My Scan History ({metrics.totalScans})</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={metrics.totalReports === 0}
            onClick={() => setConfirmScope('reports')}
          >
            <Trash2 size={15} />
            <span>Clear My Reports ({metrics.totalReports})</span>
          </button>

          <button
            type="button"
            className="btn btn-danger-outline"
            disabled={metrics.totalScans === 0 && metrics.totalReports === 0}
            onClick={() => setConfirmScope('all')}
          >
            <Trash2 size={15} />
            <span>Clear All My Data</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        isOpen={Boolean(confirmScope)}
        title={confirmScope ? modalCopy[confirmScope].title : ''}
        message={confirmScope ? modalCopy[confirmScope].message : ''}
        confirmLabel="Yes, Delete"
        confirmTone="danger"
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmScope(null)}
      />
    </div>
  );
}
