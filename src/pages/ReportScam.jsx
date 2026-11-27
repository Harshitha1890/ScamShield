import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Flag, Info } from 'lucide-react';
import { REPORT_CATEGORIES } from '../data/sampleData.js';
import { StatusBadge } from '../components/RiskBadge.jsx';
import { formatDateTime, getReports, saveReport } from '../utils/storage.js';

export default function ReportScam({
  userId = null,
  userName = '',
  prefillData,
  onReportSubmitted,
  onNavigate,
}) {
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [targetIdentifier, setTargetIdentifier] = useState('');
  const [description, setDescription] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [error, setError] = useState('');
  const [submittedReport, setSubmittedReport] = useState(null);
  const [recentReports, setRecentReports] = useState(() => getReports(userId).slice(0, 3));

  useEffect(() => {
    setRecentReports(getReports(userId).slice(0, 3));
  }, [userId]);

  useEffect(() => {
    if (prefillData) {
      if (prefillData.category && REPORT_CATEGORIES.includes(prefillData.category)) {
        setCategory(prefillData.category);
      }
      if (prefillData.targetIdentifier) {
        setTargetIdentifier(prefillData.targetIdentifier);
      }
      if (prefillData.description) {
        setDescription(prefillData.description);
      }
      setError('');
      setSubmittedReport(null);
    }
  }, [prefillData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!category) {
      setError('Please select a report category.');
      return;
    }
    if (!targetIdentifier.trim() || targetIdentifier.trim().length < 3) {
      setError('Please enter the suspicious account name, app name, or URL (at least 3 characters).');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setError('Please provide the suspicious message or description (at least 10 characters).');
      return;
    }

    const saved = saveReport(
      {
        category,
        targetIdentifier,
        description,
        additionalDetails,
        submittedByName: userName || null,
      },
      userId
    );

    setSubmittedReport(saved);
    setRecentReports(getReports(userId).slice(0, 3));
    setTargetIdentifier('');
    setDescription('');
    setAdditionalDetails('');
    onReportSubmitted();
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-warning">
        <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Local Allegation Record Only:</strong> Reports saved here are{' '}
          <strong>user-submitted allegations stored locally in your browser</strong> for personal
          tracking and evidence preparation. ScamShield does not transmit reports to government
          authorities or a central database. For official action in India, submit complaints on{' '}
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#92400e', fontWeight: 700 }}
          >
            cybercrime.gov.in
          </a>{' '}
          or call <strong>1930</strong>.
        </div>
      </div>

      {submittedReport && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: 700 }}>
              Report Saved Locally — Reference: {submittedReport.referenceId}
            </div>
            <div style={{ marginTop: '3px' }}>
              Submitted on {formatDateTime(submittedReport.submittedAt)} · Status:{' '}
              {submittedReport.statusLabel}
            </div>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('my-reports')}
              >
                Track in My Reports
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('safety-centre')}
              >
                Official Reporting Steps (1930)
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Log Suspicious Scam Activity</h2>
            <p className="card-subtitle">
              Document suspicious messages, URLs, social media handles, or fake trading apps locally.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="stack-md">
          <div className="form-grid">
            <div>
              <label htmlFor="report-category" className="field-label">
                Report Category <span className="required-star">*</span>
              </label>
              <select
                id="report-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {REPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-target" className="field-label">
                Account Name, App, or URL <span className="required-star">*</span>
              </label>
              <input
                id="report-target"
                type="text"
                className="input"
                placeholder="e.g., @vip_profit_desk, https://example-scam.xyz, or App Name"
                value={targetIdentifier}
                onChange={(e) => {
                  setTargetIdentifier(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="report-description" className="field-label">
              Suspicious Message or Description <span className="required-star">*</span>
            </label>
            <textarea
              id="report-description"
              className="textarea"
              style={{ minHeight: '110px' }}
              placeholder="Paste the suspicious message or describe how the suspected scam operated..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <div>
            <label htmlFor="report-details" className="field-label">
              Additional Details (Optional)
            </label>
            <textarea
              id="report-details"
              className="textarea"
              style={{ minHeight: '80px' }}
              placeholder="Platform where encountered (Instagram/WhatsApp/Telegram), UPI ID, phone number, or date..."
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <button type="submit" className="btn btn-primary">
              <Flag size={16} />
              <span>Save Report Locally</span>
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recently Logged Allegations</h3>
            <p className="card-subtitle">Most recent user-submitted records in this browser</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('my-reports')}
          >
            Track All Reports
          </button>
        </div>

        {recentReports.length === 0 ? (
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
            No reports logged yet. Submitted reports will appear here with a unique reference ID.
          </p>
        ) : (
          <div className="activity-list">
            {recentReports.map((rep) => (
              <div className="activity-row" key={rep.id}>
                <div className="activity-main">
                  <div className="activity-title">{rep.targetIdentifier}</div>
                  <div className="activity-meta">
                    Ref: {rep.referenceId} · {rep.category} · {formatDateTime(rep.submittedAt)}
                  </div>
                </div>
                <StatusBadge status={rep.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
