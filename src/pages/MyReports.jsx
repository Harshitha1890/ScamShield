import { useMemo, useState } from 'react';
import { FileCheck2, Flag, Info, Search, Trash2 } from 'lucide-react';
import { StatusBadge } from '../components/RiskBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { REPORT_STATUSES } from '../data/sampleData.js';
import { clearUserReportsOnly, formatDateTime, getReports } from '../utils/storage.js';

export default function MyReports({
  userId = null,
  historyVersion,
  onReportsCleared,
  onNavigate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showClearModal, setShowClearModal] = useState(false);

  const reports = useMemo(() => {
    void historyVersion;
    return getReports(userId);
  }, [userId, historyVersion]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((rep) => {
      if (statusFilter !== 'All' && rep.status !== statusFilter) {
        return false;
      }
      if (q) {
        const text = `${rep.referenceId} ${rep.category} ${rep.targetIdentifier} ${rep.description}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [reports, searchQuery, statusFilter]);

  const handleConfirmClear = () => {
    clearUserReportsOnly(userId);
    setShowClearModal(false);
    onReportsCleared();
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Local Tracking Notice:</strong> Reports listed here are stored in your browser’s{' '}
          <code>LocalStorage</code>. Status updates (Pending, Under Review, Resolved, Rejected)
          reflect reviews performed in the Demo Admin Panel on this same browser.
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">My Submitted Reports ({reports.length})</h2>
            <p className="card-subtitle">
              Track report reference IDs, current review status, and reviewer notes.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('report-scam')}
            >
              <Flag size={14} />
              <span>New Report</span>
            </button>
            {reports.length > 0 && (
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() => setShowClearModal(true)}
              >
                <Trash2 size={14} />
                <span>Clear My Reports</span>
              </button>
            )}
          </div>
        </div>

        <div className="filter-bar">
          <div className="tab-group" role="tablist" aria-label="Filter report statuses">
            {['All', ...REPORT_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`tab-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="search-box" style={{ maxWidth: '320px' }}>
            <Search size={15} />
            <input
              type="text"
              className="input"
              placeholder="Track by Reference ID (SS-...) or keyword"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search my reports"
            />
          </div>
        </div>
      </section>

      {filteredReports.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <FileCheck2 size={28} color="#2563eb" />
            <h4>{reports.length === 0 ? 'No reports submitted yet' : 'No matching reports found'}</h4>
            <p>
              {reports.length === 0
                ? 'Submit a suspicious message, URL, account, or app to receive a unique reference ID and track its status here.'
                : 'Try clearing the search query or selecting a different status tab.'}
            </p>
            {reports.length === 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('report-scam')}
              >
                Submit First Report
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {filteredReports.map((rep) => (
            <article className="card" key={rep.id}>
              <div className="indicator-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    className="weight-pill"
                    style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 700 }}
                  >
                    {rep.referenceId}
                  </span>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>{rep.category}</span>
                </div>
                <StatusBadge status={rep.status} />
              </div>

              <div style={{ fontWeight: 600, color: '#1e293b', marginTop: '8px' }}>
                Target: {rep.targetIdentifier}
              </div>

              <p style={{ margin: '6px 0', fontSize: '13.5px', color: '#334155' }}>
                {rep.description}
              </p>

              {rep.additionalDetails && (
                <p style={{ margin: '4px 0 6px', fontSize: '12.5px', color: '#64748b' }}>
                  Additional Context: {rep.additionalDetails}
                </p>
              )}

              {rep.internalNotes && (
                <div className="evidence-box" style={{ marginTop: '8px' }}>
                  <strong>Review Note:</strong> {rep.internalNotes}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '12px',
                  color: '#64748b',
                  marginTop: '10px',
                }}
              >
                <span>Submitted: {formatDateTime(rep.submittedAt)}</span>
                <span>Last Updated: {formatDateTime(rep.updatedAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear Submitted Reports?"
        message="This will remove all locally stored scam reports from this browser profile. Your scan history will remain intact."
        confirmLabel="Yes, Clear Reports"
        confirmTone="danger"
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
}
