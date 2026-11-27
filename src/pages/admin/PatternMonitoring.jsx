import { useMemo } from 'react';
import { AlertTriangle, Info, Link2, MessageSquareWarning, UserCheck } from 'lucide-react';
import { getSuspiciousPatterns } from '../../utils/storage.js';

export default function PatternMonitoring({ historyVersion }) {
  const patterns = useMemo(() => {
    void historyVersion;
    return getSuspiciousPatterns();
  }, [historyVersion]);

  const isEmpty =
    patterns.repeatedUrls.length === 0 &&
    patterns.reportedAccounts.length === 0 &&
    patterns.commonPhrases.length === 0 &&
    patterns.reportedCategories.length === 0;

  return (
    <div className="stack-lg">
      <div className="alert alert-warning">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Allegations vs. Verified Threats:</strong> Items below aggregate{' '}
          <strong>user-submitted reports and heuristic scan detections</strong> stored in this
          browser. Being reported or flagged by heuristics does <strong>not</strong> automatically
          prove an account or website is fraudulent without independent verification.
        </div>
      </div>

      {isEmpty ? (
        <section className="card">
          <div className="empty-state">
            <Info size={28} color="#64748b" />
            <h4>No suspicious patterns aggregated yet</h4>
            <p>
              As messages/URLs are scanned and reports are submitted, recurring URLs, account names,
              scam phrases, and categories will appear here automatically.
            </p>
          </div>
        </section>
      ) : (
        <div className="two-col-grid">
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <Link2 size={17} color="#dc2626" />
                  <span>Repeated Suspicious URLs / Hosts</span>
                </h3>
                <p className="card-subtitle">Flagged by URL heuristics or user allegations</p>
              </div>
            </div>

            {patterns.repeatedUrls.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                No suspicious URLs recorded yet.
              </p>
            ) : (
              <div className="activity-list">
                {patterns.repeatedUrls.map((item, idx) => (
                  <div className="activity-row" key={`${item.identifier}-${idx}`}>
                    <div className="activity-main">
                      <div className="activity-title">{item.identifier}</div>
                      <div className="activity-meta">
                        Source: {item.source}
                        {item.maxScore !== null ? ` · Max Heuristic Score: ${item.maxScore}/100` : ''}
                      </div>
                    </div>
                    <span className="weight-pill">{item.count} occurrence(s)</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <UserCheck size={17} color="#d97706" />
                  <span>Frequently Reported Accounts & Apps</span>
                </h3>
                <p className="card-subtitle">Unverified user-submitted target identifiers</p>
              </div>
            </div>

            {patterns.reportedAccounts.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                No accounts or apps reported yet.
              </p>
            ) : (
              <div className="activity-list">
                {patterns.reportedAccounts.map((item, idx) => (
                  <div className="activity-row" key={`${item.identifier}-${idx}`}>
                    <div className="activity-main">
                      <div className="activity-title">{item.identifier}</div>
                      <div className="activity-meta">
                        {item.category} · Unverified Allegation
                      </div>
                    </div>
                    <span className="weight-pill">{item.count} report(s)</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <MessageSquareWarning size={17} color="#2563eb" />
                  <span>Common Detected Scam Phrases</span>
                </h3>
                <p className="card-subtitle">Most frequently matched phrases in Message Scanner</p>
              </div>
            </div>

            {patterns.commonPhrases.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                No suspicious phrases matched yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {patterns.commonPhrases.map((item, idx) => (
                  <span className="phrase-tag" key={`${item.phrase}-${idx}`}>
                    “{item.phrase}” ({item.count})
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Frequently Reported Categories</h3>
                <p className="card-subtitle">Ranked by number of local user reports</p>
              </div>
            </div>

            {patterns.reportedCategories.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                No report categories logged yet.
              </p>
            ) : (
              <div className="activity-list">
                {patterns.reportedCategories.map((item) => (
                  <div className="activity-row" key={item.category}>
                    <div className="activity-main">
                      <div className="activity-title">{item.category}</div>
                    </div>
                    <span className="weight-pill">{item.count} report(s)</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
