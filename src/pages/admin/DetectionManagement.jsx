import { useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import {
  getMessageRulesWithConfig,
  MIN_ACTIVE_MESSAGE_RULES,
} from '../../detection/messageDetector.js';
import {
  getUrlRulesWithConfig,
  MIN_ACTIVE_URL_RULES,
} from '../../detection/urlDetector.js';
import { resetRuleConfig, saveRuleConfig } from '../../utils/storage.js';

export default function DetectionManagement({ onConfigChanged }) {
  const [messageRules, setMessageRules] = useState(() => getMessageRulesWithConfig());
  const [urlRules, setUrlRules] = useState(() => getUrlRulesWithConfig());
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const activeMessageCount = messageRules.filter((r) => r.enabled).length;
  const activeUrlCount = urlRules.filter((r) => r.enabled).length;

  const updateMessageRule = (id, patch) => {
    setError('');
    setNotice('');
    setMessageRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const updateUrlRule = (id, patch) => {
    setError('');
    setNotice('');
    setUrlRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleSave = () => {
    setError('');
    setNotice('');

    if (activeMessageCount < MIN_ACTIVE_MESSAGE_RULES) {
      setError(
        `Safety check: At least ${MIN_ACTIVE_MESSAGE_RULES} message detection rules must remain enabled.`
      );
      return;
    }
    if (activeUrlCount < MIN_ACTIVE_URL_RULES) {
      setError(
        `Safety check: At least ${MIN_ACTIVE_URL_RULES} URL detection rules must remain enabled.`
      );
      return;
    }

    const invalidWeight = [...messageRules, ...urlRules].find(
      (r) => !Number.isFinite(Number(r.weight)) || Number(r.weight) < 5 || Number(r.weight) > 50
    );
    if (invalidWeight) {
      setError(
        `Invalid weight on "${invalidWeight.name}". Weights must be integers between 5 and 50.`
      );
      return;
    }

    const messageMap = {};
    for (const r of messageRules) {
      messageMap[r.id] = { enabled: r.enabled, weight: Math.round(Number(r.weight)) };
    }
    const urlMap = {};
    for (const r of urlRules) {
      urlMap[r.id] = { enabled: r.enabled, weight: Math.round(Number(r.weight)) };
    }

    saveRuleConfig({ messageRules: messageMap, urlRules: urlMap });
    setNotice('Detection rules saved. New scans in Message Scanner and URL Scanner will use these weights immediately.');
    onConfigChanged();
  };

  const handleReset = () => {
    resetRuleConfig();
    setMessageRules(getMessageRulesWithConfig());
    setUrlRules(getUrlRulesWithConfig());
    setShowResetModal(false);
    setError('');
    setNotice('All message and URL detection rules have been restored to default weights and active states.');
    onConfigChanged();
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Live Engine Calibration:</strong> Adjusting weights (allowed range: 5–50) or
          toggling rules updates the actual <code>analyzeMessage()</code> and{' '}
          <code>analyzeUrl()</code> engines while keeping final scores normalized between{' '}
          <strong>0 and 100</strong>. Safety guards prevent disabling all checks.
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>
          Active Message Rules: <strong>{activeMessageCount}/{messageRules.length}</strong> (min{' '}
          {MIN_ACTIVE_MESSAGE_RULES}) · Active URL Rules:{' '}
          <strong>{activeUrlCount}/{urlRules.length}</strong> (min {MIN_ACTIVE_URL_RULES})
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowResetModal(true)}
          >
            <RotateCcw size={15} />
            <span>Reset to Defaults</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            <Save size={15} />
            <span>Save Rule Configuration</span>
          </button>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Message Detection Rules ({messageRules.length})</h2>
            <p className="card-subtitle">
              Weighted NLP & pattern indicators evaluated in Investment Message Detector
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Enabled</th>
                <th>Rule Name & Explanation</th>
                <th>Category</th>
                <th>Default</th>
                <th>Weight (5–50)</th>
              </tr>
            </thead>
            <tbody>
              {messageRules.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <label className="switch" aria-label={`Toggle ${rule.name}`}>
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) => {
                          const next = e.target.checked;
                          if (!next && activeMessageCount <= MIN_ACTIVE_MESSAGE_RULES) {
                            setError(
                              `Cannot disable "${rule.name}". At least ${MIN_ACTIVE_MESSAGE_RULES} message rules must stay enabled.`
                            );
                            return;
                          }
                          updateMessageRule(rule.id, { enabled: next });
                        }}
                      />
                      <span className="switch-slider" />
                    </label>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{rule.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      {rule.explanation}
                    </div>
                  </td>
                  <td>
                    <span className="weight-pill">{rule.category}</span>
                  </td>
                  <td>{rule.defaultWeight}</td>
                  <td style={{ width: '115px' }}>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      className="input"
                      style={{ padding: '6px 8px' }}
                      aria-label={`Weight for ${rule.name}`}
                      value={rule.weight}
                      onChange={(e) => updateMessageRule(rule.id, { weight: Number(e.target.value) })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">URL Detection Rules ({urlRules.length})</h2>
            <p className="card-subtitle">
              Offline structural & domain checks evaluated in URL Scanner
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Enabled</th>
                <th>Rule Name & Explanation</th>
                <th>Category</th>
                <th>Default</th>
                <th>Weight (5–50)</th>
              </tr>
            </thead>
            <tbody>
              {urlRules.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <label className="switch" aria-label={`Toggle ${rule.name}`}>
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) => {
                          const next = e.target.checked;
                          if (!next && activeUrlCount <= MIN_ACTIVE_URL_RULES) {
                            setError(
                              `Cannot disable "${rule.name}". At least ${MIN_ACTIVE_URL_RULES} URL rules must stay enabled.`
                            );
                            return;
                          }
                          updateUrlRule(rule.id, { enabled: next });
                        }}
                      />
                      <span className="switch-slider" />
                    </label>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{rule.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      {rule.explanation}
                    </div>
                  </td>
                  <td>
                    <span className="weight-pill">{rule.category}</span>
                  </td>
                  <td>{rule.defaultWeight}</td>
                  <td style={{ width: '115px' }}>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      className="input"
                      style={{ padding: '6px 8px' }}
                      aria-label={`Weight for ${rule.name}`}
                      value={rule.weight}
                      onChange={(e) => updateUrlRule(rule.id, { weight: Number(e.target.value) })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        isOpen={showResetModal}
        title="Reset Detection Rules to Defaults?"
        message="This will restore all message and URL rule weights and re-enable every rule to factory defaults."
        confirmLabel="Reset Rules"
        confirmTone="danger"
        onConfirm={handleReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
