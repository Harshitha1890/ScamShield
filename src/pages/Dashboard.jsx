import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Flag,
  Link2,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import RiskBadge, { StatusBadge } from '../components/RiskBadge.jsx';
import { formatDateTime, getAwarenessArticles } from '../utils/storage.js';

export default function Dashboard({ metrics, onNavigate }) {
  const highlights = getAwarenessArticles({ publishedOnly: true }).slice(0, 3);

  return (
    <div className="stack-lg">
      <section className="hero-banner">
        <div>
          <h2>Proactive Protection Against Digital Investment Scams</h2>
          <p>
            Analyze suspicious WhatsApp, Telegram, or Instagram investment pitches and inspect
            untrusted links before transferring funds or sharing sensitive credentials.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-teal"
            onClick={() => onNavigate('message-scanner')}
          >
            <MessageSquareWarning size={17} />
            <span>Scan Message</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('url-scanner')}
          >
            <Link2 size={17} />
            <span>Scan URL</span>
          </button>
        </div>
      </section>

      <section className="stats-grid" aria-label="Local Security Statistics">
        <StatCard
          label="Total Scans"
          value={metrics.totalScans}
          caption={`${metrics.messageScanCount} messages · ${metrics.urlScanCount} URLs`}
          icon={Activity}
          tone="navy"
        />
        <StatCard
          label="Suspicious Detections"
          value={metrics.suspiciousCount}
          caption="Score 25–59 heuristic threshold"
          icon={AlertTriangle}
          tone="orange"
        />
        <StatCard
          label="High-Risk Detections"
          value={metrics.highRiskCount}
          caption="Score 60–100 strong warning signals"
          icon={ShieldAlert}
          tone="red"
        />
        <StatCard
          label="Submitted Reports"
          value={metrics.totalReports}
          caption="Saved locally in browser storage"
          icon={Flag}
          tone="teal"
        />
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Scan Activity</h2>
              <p className="card-subtitle">Latest message and URL heuristic checks from this browser</p>
            </div>
            {metrics.recentScans.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('report-history')}
              >
                View All
              </button>
            )}
          </div>

          {metrics.recentScans.length === 0 ? (
            <div className="empty-state">
              <ShieldCheck size={28} color="#0d9488" />
              <h4>No scans recorded yet</h4>
              <p>
                Run your first message or URL check to see real-time risk indicators and
                explanations here.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-teal btn-sm"
                  onClick={() => onNavigate('message-scanner')}
                >
                  Open Message Scanner
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('url-scanner')}
                >
                  Open URL Scanner
                </button>
              </div>
            </div>
          ) : (
            <div className="activity-list">
              {metrics.recentScans.map((scan) => (
                <div className="activity-row" key={scan.id}>
                  <div className="activity-main">
                    <div className="activity-title">
                      {scan.type === 'message' ? scan.inputPreview : scan.submittedUrl}
                    </div>
                    <div className="activity-meta">
                      {scan.type === 'message' ? 'Message Scan' : 'URL Scan'} · Score{' '}
                      {scan.riskScore}/100 · {formatDateTime(scan.analyzedAt)}
                    </div>
                  </div>
                  <RiskBadge classification={scan.classification} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Scam Reports</h2>
              <p className="card-subtitle">User-submitted allegations logged locally</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('report-scam')}
            >
              New Report
            </button>
          </div>

          {metrics.recentReports.length === 0 ? (
            <div className="empty-state">
              <Flag size={28} color="#2563eb" />
              <h4>No scam reports logged yet</h4>
              <p>
                Record suspicious accounts, apps, or links you encounter for reference and
                evidence tracking.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('report-scam')}
              >
                Log a Suspicious Entity
              </button>
            </div>
          ) : (
            <div className="activity-list">
              {metrics.recentReports.map((report) => (
                <div className="activity-row" key={report.id}>
                  <div className="activity-main">
                    <div className="activity-title">{report.targetIdentifier}</div>
                    <div className="activity-meta">
                      {report.category} · Ref: {report.referenceId} ·{' '}
                      {formatDateTime(report.submittedAt)}
                    </div>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Scam Awareness Highlights</h2>
            <p className="card-subtitle">
              Common investment fraud patterns circulating on social media and messaging apps
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('safety-centre')}
          >
            <span>Explore Safety Centre</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="three-col-grid">
          {highlights.map((topic) => (
            <div
              key={topic.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '14px 16px',
                background: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div>
                <span className="awareness-badge">{topic.badge}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600, color: '#0f172a' }}>
                {topic.title}
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>{topic.whatItIs}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
