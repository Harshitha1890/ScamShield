import { useMemo, useState } from 'react';
import { CheckCircle2, Info, MessageSquareHeart } from 'lucide-react';
import RiskBadge, { StatusBadge } from '../../components/RiskBadge.jsx';
import { FEEDBACK_STATUSES } from '../../data/sampleData.js';
import { formatDateTime, getFeedbackList, updateFeedbackStatus } from '../../utils/storage.js';

export default function FeedbackManagement({ historyVersion, onFeedbackUpdated }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [notesById, setNotesById] = useState({});
  const [notice, setNotice] = useState('');

  const feedbackList = useMemo(() => {
    void historyVersion;
    return getFeedbackList();
  }, [historyVersion]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return feedbackList;
    return feedbackList.filter((item) => item.status === statusFilter);
  }, [feedbackList, statusFilter]);

  const handleStatusUpdate = (item, nextStatus) => {
    const note = notesById[item.id] ?? item.adminNote ?? '';
    updateFeedbackStatus(item.id, nextStatus, note);
    setNotice(`Feedback item updated to "${nextStatus}".`);
    onFeedbackUpdated();
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Advisory Review Notice:</strong> False-positive feedback represents user opinion
          and does <strong>not</strong> automatically prove a detection rule is wrong. Review
          examples carefully before modifying weights in Detection Rules.
        </div>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">User False-Positive Feedback ({feedbackList.length})</h2>
            <p className="card-subtitle">
              Review user explanations for messages or URLs believed to be legitimate
            </p>
          </div>
        </div>

        <div className="tab-group" role="tablist" aria-label="Filter feedback status">
          {['All', ...FEEDBACK_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={statusFilter === st}
              className={`tab-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="card">
          <div className="empty-state">
            <MessageSquareHeart size={28} color="#64748b" />
            <h4>{feedbackList.length === 0 ? 'No feedback submitted yet' : 'No feedback in this status'}</h4>
            <p>
              When users click “Report False Positive” on an analysis result, their explanation will
              appear here for administrator review.
            </p>
          </div>
        </section>
      ) : (
        <div className="stack-md">
          {filtered.map((item) => (
            <article className="card" key={item.id}>
              <div className="indicator-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="weight-pill">
                    {item.scanType === 'message' ? 'Message Scan' : 'URL Scan'} · Score{' '}
                    {item.riskScore}/100
                  </span>
                  <RiskBadge classification={item.classification} />
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{item.category}</span>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="evidence-box" style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                  RELATED SCAN ({item.scanId})
                </div>
                <div style={{ marginTop: '2px' }}>{item.scanPreview}</div>
              </div>

              <div style={{ margin: '8px 0' }}>
                <div className="field-label">User Explanation</div>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#334155' }}>{item.explanation}</p>
              </div>

              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
                Submitted: {formatDateTime(item.submittedAt)}
              </div>

              <div className="form-grid" style={{ alignItems: 'end' }}>
                <div>
                  <label htmlFor={`fb-note-${item.id}`} className="field-label">
                    Admin Review Note
                  </label>
                  <input
                    id={`fb-note-${item.id}`}
                    type="text"
                    className="input"
                    placeholder="Optional assessment note..."
                    value={notesById[item.id] ?? item.adminNote ?? ''}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {FEEDBACK_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-sm ${
                        item.status === st ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => handleStatusUpdate(item, st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
