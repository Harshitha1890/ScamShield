import { useMemo, useState } from 'react';
import { History, Search, Trash2 } from 'lucide-react';
import RiskBadge from '../components/RiskBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  clearScanHistoryOnly,
  formatDateTime,
  getMessageScans,
  getUrlScans,
} from '../utils/storage.js';

export default function ReportHistory({
  userId = null,
  historyVersion,
  onHistoryCleared,
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [showClearModal, setShowClearModal] = useState(false);

  const records = useMemo(() => {
    void historyVersion;
    const messageItems = getMessageScans(userId).map((m) => ({
      ...m,
      recordKind: 'message',
      timestamp: m.analyzedAt,
      searchable: `${m.fullInput} ${m.classification} ${(m.detectedPhrases || []).join(' ')}`.toLowerCase(),
    }));

    const urlItems = getUrlScans(userId).map((u) => ({
      ...u,
      recordKind: 'url',
      timestamp: u.analyzedAt,
      searchable: `${u.submittedUrl} ${u.hostname} ${u.classification}`.toLowerCase(),
    }));

    return [...messageItems, ...urlItems].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [userId, historyVersion]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (activeTab !== 'all' && item.recordKind !== activeTab) {
        return false;
      }
      if (riskFilter !== 'all' && item.classification !== riskFilter) {
        return false;
      }
      if (q && !item.searchable.includes(q)) {
        return false;
      }
      return true;
    });
  }, [records, activeTab, riskFilter, searchQuery]);

  const handleConfirmClear = () => {
    clearScanHistoryOnly(userId);
    setShowClearModal(false);
    onHistoryCleared();
  };

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Scan History</h2>
            <p className="card-subtitle">
              Previous message and URL heuristic checks persisted in this browser ({records.length}{' '}
              scans). Submitted scam reports can be tracked in{' '}
              <button
                type="button"
                onClick={() => onNavigate('my-reports')}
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
                My Reports
              </button>
              .
            </p>
          </div>
          {records.length > 0 && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => setShowClearModal(true)}
            >
              <Trash2 size={14} />
              <span>Clear Scan History</span>
            </button>
          )}
        </div>

        <div className="filter-bar">
          <div className="tab-group" role="tablist" aria-label="Filter scan types">
            {[
              { id: 'all', label: 'All Scans' },
              { id: 'message', label: 'Message Scans' },
              { id: 'url', label: 'URL Scans' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                className="input"
                placeholder="Search scanned messages, URLs, phrases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search scan history"
              />
            </div>

            <select
              className="select"
              style={{ width: 'auto', minWidth: '155px' }}
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter by risk level"
            >
              <option value="all">All Risk Levels</option>
              <option value="High Risk">High Risk</option>
              <option value="Suspicious">Suspicious</option>
              <option value="Low Risk">Low Risk</option>
            </select>
          </div>
        </div>
      </section>

      {filteredRecords.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <History size={28} color="#64748b" />
            <h4>{records.length === 0 ? 'Scan history is empty' : 'No matching scans found'}</h4>
            <p>
              {records.length === 0
                ? 'Run a message scan or URL inspection to build your local scan log.'
                : 'Try adjusting your search query, scan type tab, or risk level filter.'}
            </p>
            {records.length === 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-teal btn-sm"
                  onClick={() => onNavigate('message-scanner')}
                >
                  Scan a Message
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('url-scanner')}
                >
                  Scan a URL
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {filteredRecords.map((item) => (
            <article className="card" key={item.id}>
              <div className="indicator-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="weight-pill">
                    {item.recordKind === 'message' ? 'Message Scan' : 'URL Scan'}
                  </span>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    Score: {item.riskScore}/100
                  </span>
                </div>
                <RiskBadge classification={item.classification} />
              </div>

              <div
                style={{
                  margin: '8px 0',
                  padding: '10px 12px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13.5px',
                  wordBreak: 'break-word',
                }}
              >
                {item.recordKind === 'message' ? item.fullInput : item.submittedUrl}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '12px',
                  color: '#64748b',
                }}
              >
                <span>{item.detectedIndicators?.length || 0} indicator(s) triggered</span>
                <span>{formatDateTime(item.analyzedAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear Scan History?"
        message="This will permanently delete all saved message and URL scan records from this browser. Your submitted scam reports in My Reports will remain intact."
        confirmLabel="Yes, Clear Scans"
        confirmTone="danger"
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
}
