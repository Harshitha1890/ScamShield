import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Eye, Search, X } from 'lucide-react';
import { StatusBadge } from '../../components/RiskBadge.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { REPORT_CATEGORIES, REPORT_STATUSES } from '../../data/sampleData.js';
import { formatDateTime, getReports, updateReportStatus } from '../../utils/storage.js';
import { downloadCsvFile } from './AdminDashboard.jsx';

export default function ReportManagement({ historyVersion, onDataChanged }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Pending');
  const [draftNote, setDraftNote] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const [notice, setNotice] = useState('');

  const reports = useMemo(() => {
    void historyVersion;
    return getReports();
  }, [historyVersion]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((rep) => {
      if (statusFilter !== 'All' && rep.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && rep.category !== categoryFilter) return false;
      if (q) {
        const hay = `${rep.referenceId} ${rep.category} ${rep.targetIdentifier} ${rep.description} ${rep.internalNotes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, statusFilter, categoryFilter, searchQuery]);

  const openReviewModal = (rep) => {
    setSelectedReport(rep);
    setDraftStatus(rep.status || 'Pending');
    setDraftNote(rep.internalNotes || '');
  };

  const requestStatusChange = (targetStatus) => {
    if (!selectedReport) return;
    setPendingConfirm({
      reportId: selectedReport.id,
      referenceId: selectedReport.referenceId,
      nextStatus: targetStatus,
      note: draftNote,
    });
  };

  const executeStatusChange = () => {
    if (!pendingConfirm) return;
    const updated = updateReportStatus(
      pendingConfirm.reportId,
      pendingConfirm.nextStatus,
      pendingConfirm.note
    );
    setPendingConfirm(null);
    setSelectedReport(updated);
    setDraftStatus(updated?.status || 'Pending');
    setNotice(
      `Report ${pendingConfirm.referenceId} updated to "${pendingConfirm.nextStatus}".`
    );
    onDataChanged();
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
            <h2 className="card-title">Report Management ({reports.length})</h2>
            <p className="card-subtitle">
              Inspect user-submitted allegations, add internal notes, update review statuses, or
              export sanitized CSV records.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-teal btn-sm"
            disabled={filteredReports.length === 0}
            onClick={() => downloadCsvFile(filteredReports, 'scamshield-filtered-reports')}
          >
            <Download size={15} />
            <span>Export CSV ({filteredReports.length})</span>
          </button>
        </div>

        <div className="filter-bar">
          <div className="tab-group" role="tablist" aria-label="Filter by status">
            {['All', ...REPORT_STATUSES].map((st) => (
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

          <div className="filter-controls">
            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                className="input"
                placeholder="Search by Report ID (SS-...) or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search reports"
              />
            </div>

            <select
              className="select"
              style={{ width: 'auto', minWidth: '210px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="card">
        {filteredReports.length === 0 ? (
          <div className="empty-state">
            <h4>{reports.length === 0 ? 'No reports stored yet' : 'No matching reports found'}</h4>
            <p>
              {reports.length === 0
                ? 'Reports submitted through the User Panel will appear here for review.'
                : 'Adjust your status, category, or search filters to view reports.'}
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Category</th>
                  <th>Suspicious Account / URL</th>
                  <th>Description</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((rep) => (
                  <tr key={rep.id}>
                    <td style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 600 }}>
                      {rep.referenceId}
                    </td>
                    <td>{rep.category}</td>
                    <td style={{ fontWeight: 600, maxWidth: '200px', wordBreak: 'break-word' }}>
                      {rep.targetIdentifier}
                    </td>
                    <td style={{ maxWidth: '260px' }}>
                      {rep.description.length > 90
                        ? `${rep.description.slice(0, 90)}...`
                        : rep.description}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(rep.submittedAt)}</td>
                    <td>
                      <StatusBadge status={rep.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openReviewModal(rep)}
                      >
                        <Eye size={14} />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedReport && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="review-report-title">
          <div className="modal-card wide">
            <div className="modal-header">
              <div>
                <h3 id="review-report-title" className="modal-title">
                  Review Report {selectedReport.referenceId}
                </h3>
                <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>
                  {selectedReport.category} · Submitted {formatDateTime(selectedReport.submittedAt)}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedReport(null)}
                aria-label="Close detail view"
              >
                <X size={16} />
              </button>
            </div>

            <div className="stack-md">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="weight-pill">User-Submitted Allegation</span>
                <StatusBadge status={selectedReport.status} />
              </div>

              <div className="evidence-box">
                <strong>Suspicious Account / URL / App:</strong> {selectedReport.targetIdentifier}
              </div>

              <div>
                <div className="field-label">Submitted Message / Description</div>
                <div className="evidence-box" style={{ whiteSpace: 'pre-wrap' }}>
                  {selectedReport.description}
                </div>
              </div>

              {selectedReport.additionalDetails && (
                <div>
                  <div className="field-label">Additional Details</div>
                  <div className="evidence-box">{selectedReport.additionalDetails}</div>
                </div>
              )}

              <div className="form-grid">
                <div>
                  <label htmlFor="admin-status-select" className="field-label">
                    Update Status
                  </label>
                  <select
                    id="admin-status-select"
                    className="select"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value)}
                  >
                    {REPORT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-internal-note" className="field-label">
                  Internal Review Notes (Visible in Report Tracking)
                </label>
                <textarea
                  id="admin-internal-note"
                  className="textarea"
                  style={{ minHeight: '85px' }}
                  placeholder="Add verification notes, context, or triage rationale..."
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                />
              </div>

              {selectedReport.noteHistory?.length > 0 && (
                <div>
                  <div className="field-label">Note Audit Trail</div>
                  <div className="stack-md" style={{ gap: '8px' }}>
                    {selectedReport.noteHistory.map((item) => (
                      <div className="evidence-box" key={item.id} style={{ margin: 0 }}>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                          {formatDateTime(item.createdAt)} · Status: {item.statusAtTime}
                        </div>
                        <div>{item.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => requestStatusChange('Rejected')}
              >
                Mark Rejected
              </button>
              <button
                type="button"
                className="btn btn-teal"
                onClick={() => requestStatusChange('Resolved')}
              >
                Mark Resolved
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => requestStatusChange(draftStatus)}
              >
                Save Status Update
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(pendingConfirm)}
        title="Confirm Report Status Change"
        message={
          pendingConfirm
            ? `Are you sure you want to update report ${pendingConfirm.referenceId} to "${pendingConfirm.nextStatus}"?`
            : ''
        }
        confirmLabel="Confirm Update"
        confirmTone={pendingConfirm?.nextStatus === 'Rejected' ? 'danger' : 'primary'}
        onConfirm={executeStatusChange}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
