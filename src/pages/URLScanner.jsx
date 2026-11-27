import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  GlobeLock,
  Info,
  Link2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { analyzeUrl } from '../detection/urlDetector.js';
import { RiskMeter } from '../components/RiskBadge.jsx';
import FeedbackWidget from '../components/FeedbackWidget.jsx';
import { SAMPLE_URLS } from '../data/sampleData.js';
import { formatDateTime, saveUrlScan } from '../utils/storage.js';

export default function URLScanner({ userId = null, onScanComplete, onPrefillReport }) {
  const [urlInput, setUrlInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleLoadSample = (sample) => {
    setUrlInput(sample.url);
    setError('');
  };

  const handleClear = () => {
    setUrlInput('');
    setError('');
    setResult(null);
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    setError('');

    if (!urlInput.trim()) {
      setError('Please enter a website URL to inspect.');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      try {
        const analysis = analyzeUrl(urlInput);
        saveUrlScan(analysis, userId);
        setResult(analysis);
        onScanComplete();
      } catch (err) {
        setError(err.message || 'Unable to parse URL.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 220);
  };

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Safe Offline Inspection:</strong> ScamShield never opens, visits, or sends network
          requests to submitted URLs. Results reflect structural and domain heuristics—not live
          threat-intelligence verification.
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Investment URL Scanner</h2>
            <p className="card-subtitle">
              Inspect investment website links for typosquatting, IP hosts, URL shorteners,
              unusual subdomains, misleading characters, and transport security signals.
            </p>
          </div>
        </div>

        <div style={{ marginBottom: '10px', fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>
          Illustrative Test URLs (fabricated examples — never opened):
        </div>
        <div className="sample-strip">
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-chip"
              onClick={() => handleLoadSample(sample)}
            >
              <Sparkles size={13} />
              <span>{sample.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyze} className="stack-md">
          <div>
            <label htmlFor="url-input" className="field-label">
              Website URL <span className="required-star">*</span>
            </label>
            <input
              id="url-input"
              type="text"
              className="input"
              placeholder="Paste URL here (e.g., https://example.com or http://zer0dha-vip.xyz/claim)"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={isAnalyzing}>
              {isAnalyzing ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>Inspecting URL...</span>
                </>
              ) : (
                <>
                  <Link2 size={17} />
                  <span>Analyse URL</span>
                </>
              )}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleClear}>
              <Eraser size={16} />
              <span>Clear</span>
            </button>
          </div>
        </form>
      </section>

      {result && (
        <section className="stack-md" aria-live="polite">
          <div className="alert alert-warning">
            <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Heuristic Pattern Notice:</strong> {result.disclaimer}
            </div>
          </div>

          <RiskMeter
            score={result.riskScore}
            classification={result.classification}
            summary={result.riskMeta.summary}
          />

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">URL Inspection Details</h3>
                <p className="card-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={13} />
                  <span>Analyzed on {formatDateTime(result.analyzedAt)}</span>
                </p>
              </div>
              {result.classification !== 'Low Risk' && onPrefillReport && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() =>
                    onPrefillReport({
                      category: 'Suspicious Website URL',
                      targetIdentifier: result.submittedUrl,
                      description: `Flagged by ScamShield URL Scanner with heuristic score ${result.riskScore}/100 (${result.classification}).`,
                    })
                  }
                >
                  <Flag size={14} />
                  <span>Report This URL</span>
                </button>
              )}
            </div>

            <div className="three-col-grid" style={{ marginBottom: '18px' }}>
              <div className="evidence-box">
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>SUBMITTED URL</div>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{result.submittedUrl}</div>
              </div>
              <div className="evidence-box">
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>HOST / ROOT DOMAIN</div>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>
                  {result.hostname} ({result.rootDomain})
                </div>
              </div>
              <div className="evidence-box">
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>TRANSPORT SIGNAL</div>
                <div style={{ fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GlobeLock size={14} />
                  <span>
                    {result.protocol}{' '}
                    {result.protocol === 'HTTPS'
                      ? '(Encrypted transport; does not verify legitimacy)'
                      : '(Unencrypted HTTP signal)'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div className="field-label">
                Detected URL Indicators ({result.detectedIndicators.length})
              </div>
              {result.detectedIndicators.length === 0 ? (
                <div className="alert alert-success">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>
                    No suspicious structural URL patterns were detected. Remember that deceptive
                    scams can still be hosted on clean-looking HTTPS domains.
                  </span>
                </div>
              ) : (
                <div className="indicator-list">
                  {result.detectedIndicators.map((indicator) => (
                    <div className="indicator-item" key={indicator.id}>
                      <div className="indicator-header">
                        <span className="indicator-title">{indicator.name}</span>
                        <span className="weight-pill">Weight +{indicator.weight}</span>
                      </div>
                      <div className="evidence-box">
                        <strong>Signal:</strong> {indicator.evidence}
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: '#334155' }}>
                        {indicator.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="field-label">Safety Recommendations</div>
              <ul className="bullet-list">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="alert alert-info" style={{ marginTop: '14px' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                <strong>Detection Limitations:</strong> Offline URL parsing cannot verify domain
                ownership (WHOIS), SSL certificate issuers, or live phishing blocklists. A low
                score does not guarantee a website is legitimate.
              </span>
            </div>

            <FeedbackWidget
              scanResult={result}
              userId={userId}
              onFeedbackSubmitted={onScanComplete}
            />
          </div>
        </section>
      )}
    </div>
  );
}
