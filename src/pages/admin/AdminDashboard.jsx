import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Info,
  MessageSquareHeart,
  ShieldAlert,
} from 'lucide-react';
import StatCard from '../../components/StatCard.jsx';
import { StatusBadge } from '../../components/RiskBadge.jsx';
import { formatDateTime, generateReportsCsv, getReports } from '../../utils/storage.js';

export function downloadCsvFile(reports, filenamePrefix = 'scamshield-reports') {
  const csv = generateReportsCsv(reports);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminDashboard({ adminMetrics, onNavigate }) {
  const maxCategoryCount = Math.max(
    1,
    ...adminMetrics.reportsByCategory.map((item) => item.count)
  );
  const maxDailyTotal = Math.max(
    1,
    ...adminMetrics.scanningActivity.map((day) => day.total)
  );

  const statusToneClass = {
    Pending: 'amber',
    'Under Review': '',
    Resolved: 'green',
    Rejected: 'red',
  };

  const handleQuickExport = () => {
    const allReports = getReports();
    downloadCsvFile(allReports);
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Demo Administrator Console (LocalStorage Mode):</strong> All metrics, charts,
          and report queues below are computed strictly from data saved in this browser profile—no
          synthetic or random numbers are generated.
        </div>
      </div>

      <section className="hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>ScamShield Operations & Moderation Overview</h2>
          <p>
            Monitor scan activity, triage user-submitted allegations, calibrate heuristic detection
            rules, and manage Safety Centre educational content.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-teal"
            onClick={() => onNavigate('admin-reports')}
          >
            Review Reports ({adminMetrics.pendingCount} Pending)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={adminMetrics.totalReports === 0}
            onClick={handleQuickExport}
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      <section className="stats-grid" aria-label="Admin Primary KPIs">
        <StatCard
          label="Total Scans"
          value={adminMetrics.totalScans}
          caption={`${adminMetrics.messageScanCount} message · ${adminMetrics.urlScanCount} URL`}
          icon={Activity}
          tone="navy"
        />
        <StatCard
          label="High-Risk Detections"
          value={adminMetrics.highRiskCount}
          caption={`${adminMetrics.suspiciousCount} suspicious detections`}
          icon={ShieldAlert}
          tone="red"
        />
        <StatCard
          label="Total Submitted Reports"
          value={adminMetrics.totalReports}
          caption={`${adminMetrics.pendingCount} pending · ${adminMetrics.underReviewCount} under review`}
          icon={FileText}
          tone="orange"
        />
        <StatCard
          label="Resolved Reports"
          value={adminMetrics.resolvedCount}
          caption={`${adminMetrics.rejectedCount} rejected · ${adminMetrics.openFeedbackCount} new feedback`}
          icon={CheckCircle2}
          tone="teal"
        />
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Scam Reports by Category</h3>
              <p className="card-subtitle">Distribution across submitted allegation categories</p>
            </div>
          </div>

          {adminMetrics.totalReports === 0 ? (
            <div className="empty-state">
              <h4>No report data yet</h4>
              <p>Reports submitted by users will populate category counts automatically.</p>
            </div>
          ) : (
            <div className="chart-bars">
              {adminMetrics.reportsByCategory.map((item) => (
                <div className="chart-bar-row" key={item.category}>
                  <div className="chart-bar-meta">
                    <span>{item.category}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill teal"
                      style={{ width: `${Math.round((item.count / maxCategoryCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Report Status Distribution</h3>
              <p className="card-subtitle">Current workflow queue breakdown</p>
            </div>
          </div>

          {adminMetrics.totalReports === 0 ? (
            <div className="empty-state">
              <h4>No reports in queue</h4>
              <p>Status distribution updates in real time as reports are triaged.</p>
            </div>
          ) : (
            <div className="chart-bars">
              {adminMetrics.statusDistribution.map((item) => {
                const pct = Math.round((item.count / Math.max(1, adminMetrics.totalReports)) * 100);
                return (
                  <div className="chart-bar-row" key={item.status}>
                    <div className="chart-bar-meta">
                      <span>{item.status}</span>
                      <strong>
                        {item.count} ({pct}%)
                      </strong>
                    </div>
                    <div className="chart-bar-track">
                      <div
                        className={`chart-bar-fill ${statusToneClass[item.status] || ''}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Scanning Activity Over Time</h3>
            <p className="card-subtitle">
              Daily message and URL scans recorded locally (last {adminMetrics.scanningActivity.length}{' '}
              active day{adminMetrics.scanningActivity.length === 1 ? '' : 's'})
            </p>
          </div>
          <div style={{ display: 'flex', gap: '14px', fontSize: '12px', color: '#475569' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: '#0d9488' }} />
              Message Scans
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: '#2563eb' }} />
              URL Scans
            </span>
          </div>
        </div>

        {adminMetrics.scanningActivity.length === 0 ? (
          <div className="empty-state">
            <h4>No scanning activity recorded yet</h4>
            <p>Run message or URL scans in the User Panel to visualize daily scan volume.</p>
          </div>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg
              viewBox={`0 0 ${Math.max(420, adminMetrics.scanningActivity.length * 82)} 190`}
              style={{ width: '100%', minWidth: '380px', height: '190px', display: 'block' }}
              role="img"
              aria-label="Bar chart of daily message and URL scans"
            >
              <line x1="20" y1="150" x2="100%" y2="150" stroke="#cbd5e1" strokeWidth="1" />
              {adminMetrics.scanningActivity.map((day, idx) => {
                const xBase = 36 + idx * 78;
                const chartHeight = 120;
                const msgH = Math.round((day.messageScans / maxDailyTotal) * chartHeight);
                const urlH = Math.round((day.urlScans / maxDailyTotal) * chartHeight);

                return (
                  <g key={day.dateKey}>
                    <rect
                      x={xBase}
                      y={150 - msgH}
                      width="20"
                      height={msgH}
                      rx="3"
                      fill="#0d9488"
                    />
                    <rect
                      x={xBase + 24}
                      y={150 - urlH}
                      width="20"
                      height={urlH}
                      rx="3"
                      fill="#2563eb"
                    />
                    <text
                      x={xBase + 22}
                      y={144 - Math.max(msgH, urlH)}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#334155"
                    >
                      {day.total}
                    </text>
                    <text
                      x={xBase + 22}
                      y="170"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#64748b"
                    >
                      {day.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Submitted Reports</h3>
            <p className="card-subtitle">
              Latest allegations awaiting triage or status updates ({adminMetrics.feedbackCount}{' '}
              false-positive feedback entries logged)
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('admin-feedback')}
            >
              <MessageSquareHeart size={14} />
              <span>Feedback ({adminMetrics.openFeedbackCount} New)</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('admin-reports')}
            >
              Manage All Reports
            </button>
          </div>
        </div>

        {adminMetrics.recentReports.length === 0 ? (
          <div className="empty-state">
            <Clock size={26} color="#64748b" />
            <h4>No submitted reports</h4>
            <p>Submitted user allegations will appear here for review.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Category</th>
                  <th>Target</th>
                  <th>Submitted</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {adminMetrics.recentReports.map((rep) => (
                  <tr key={rep.id}>
                    <td style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 600 }}>
                      {rep.referenceId}
                    </td>
                    <td>{rep.category}</td>
                    <td>{rep.targetIdentifier}</td>
                    <td>{formatDateTime(rep.submittedAt)}</td>
                    <td>
                      <StatusBadge status={rep.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
