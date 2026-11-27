import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { RISK_LEVELS } from '../detection/riskScoring.js';

export function getToneFromClassification(classification) {
  if (classification === RISK_LEVELS.HIGH) return 'high';
  if (classification === RISK_LEVELS.SUSPICIOUS) return 'suspicious';
  return 'low';
}

export default function RiskBadge({ classification }) {
  const tone = getToneFromClassification(classification);
  const Icon =
    tone === 'high' ? ShieldAlert : tone === 'suspicious' ? AlertTriangle : CheckCircle2;

  return (
    <span className={`risk-badge ${tone}`}>
      <Icon size={13} strokeWidth={2.3} />
      <span>{classification}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const slug = String(status || 'Pending')
    .toLowerCase()
    .replace(/\s+/g, '-');
  return <span className={`status-badge ${slug}`}>{status || 'Pending'}</span>;
}

export function RiskMeter({ score, classification, summary }) {
  const tone = getToneFromClassification(classification);

  return (
    <div className="risk-meter-card">
      <div className="risk-score-row">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Heuristic Risk Score
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '4px' }}>
            <span className={`risk-score-number ${tone}`}>{score}</span>
            <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>/ 100</span>
          </div>
        </div>
        <RiskBadge classification={classification} />
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <div className={`progress-fill ${tone}`} style={{ width: `${Math.max(score, 3)}%` }} />
      </div>

      <div style={{ fontSize: '13px', color: '#334155', fontWeight: 500 }}>{summary}</div>
    </div>
  );
}
