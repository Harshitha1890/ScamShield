import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Info,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import { analyzeMessage } from '../detection/messageDetector.js';
import { RiskMeter } from '../components/RiskBadge.jsx';
import FeedbackWidget from '../components/FeedbackWidget.jsx';
import { SAMPLE_MESSAGES } from '../data/sampleData.js';
import { formatDateTime, saveMessageScan } from '../utils/storage.js';

export default function MessageScanner({ userId = null, onScanComplete, onPrefillReport }) {
  const [messageText, setMessageText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleLoadSample = (sample) => {
    setMessageText(sample.text);
    setError('');
  };

  const handleClear = () => {
    setMessageText('');
    setError('');
    setResult(null);
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    setError('');

    if (!messageText.trim()) {
      setError('Please paste or type an investment message before running the analysis.');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      try {
        const analysis = analyzeMessage(messageText);
        saveMessageScan(analysis, userId);
        setResult(analysis);
        onScanComplete();
      } catch (err) {
        setError(err.message || 'Unable to analyze message.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 240);
  };

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Investment Message Detector</h2>
            <p className="card-subtitle">
              Paste any suspicious WhatsApp, Telegram, Instagram DM, or SMS investment pitch for
              explainable heuristic risk scoring.
            </p>
          </div>
        </div>

        <div style={{ marginBottom: '10px', fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>
          Load Demonstration Sample (runs live through the detection engine):
        </div>
        <div className="sample-strip">
          {SAMPLE_MESSAGES.map((sample) => (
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
            <label htmlFor="message-input" className="field-label">
              Investment Message Content <span className="required-star">*</span>
            </label>
            <textarea
              id="message-input"
              className="textarea"
              placeholder="Paste the message here (e.g., profit promises, UPI/payment instructions, Telegram/WhatsApp group invites, OTP requests)..."
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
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

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={isAnalyzing}>
                {isAnalyzing ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    <span>Analyzing Patterns...</span>
                  </>
                ) : (
                  <>
                    <SearchCheck size={17} />
                    <span>Analyse Message</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClear}
                disabled={isAnalyzing && !messageText}
              >
                <Eraser size={16} />
                <span>Clear</span>
              </button>
            </div>

            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {messageText.length} characters · Client-side analysis only
            </span>
          </div>
        </form>
      </section>

      {result && (
        <section className="stack-md" aria-live="polite">
          <div className="alert alert-info">
            <Info size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Heuristic Risk Disclaimer:</strong> {result.disclaimer}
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
                <h3 className="card-title">Analysis Breakdown</h3>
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
                      category: 'Suspicious Investment Message',
                      targetIdentifier: 'Investment Message Pitch',
                      description: result.fullInput,
                    })
                  }
                >
                  <Flag size={14} />
                  <span>Report This Message</span>
                </button>
              )}
            </div>

            {result.contextNote && (
              <div className="alert alert-warning" style={{ marginBottom: '14px' }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{result.contextNote}</span>
              </div>
            )}

            <div style={{ marginBottom: '18px' }}>
              <div className="field-label">Detected Suspicious Phrases ({result.detectedPhrases.length})</div>
              {result.detectedPhrases.length === 0 ? (
                <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                  No suspicious scam phrases matched by heuristic rules.
                </p>
              ) : (
                <div className="phrase-tags">
                  {result.detectedPhrases.map((phrase, idx) => (
                    <span className="phrase-tag" key={`${phrase}-${idx}`}>
                      “{phrase}”
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div className="field-label">
                Detected Indicators & Explanations ({result.detectedIndicators.length})
              </div>
              {result.detectedIndicators.length === 0 ? (
                <div className="alert alert-success">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>
                    No high-risk investment scam indicators were triggered. Always still verify the
                    sender and regulatory registration independently.
                  </span>
                </div>
              ) : (
                <div className="indicator-list">
                  {result.detectedIndicators.map((indicator) => (
                    <div className="indicator-item" key={indicator.id}>
                      <div className="indicator-header">
                        <span className="indicator-title">{indicator.name}</span>
                        <span className="weight-pill">
                          {indicator.category} · Weight +{indicator.weight}
                        </span>
                      </div>
                      <div className="phrase-tags">
                        {indicator.matchedPhrases.map((p, i) => (
                          <span className="phrase-tag" key={`${indicator.id}-${i}`}>
                            {p}
                          </span>
                        ))}
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#334155' }}>
                        {indicator.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="field-label">Recommended Safety Actions</div>
              <ul className="bullet-list">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="alert alert-warning" style={{ marginTop: '14px' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                <strong>Detection Limitations:</strong> Offline heuristic rules evaluate English
                and common Indian financial text patterns. Novel phrasing, regional scripts, or
                image-based screenshots are not inspected unless transcribed into text.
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
