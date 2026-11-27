import { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquarePlus } from 'lucide-react';
import { FEEDBACK_CATEGORIES } from '../data/sampleData.js';
import { saveFeedback } from '../utils/storage.js';

export default function FeedbackWidget({ scanResult, userId = null, onFeedbackSubmitted }) {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  if (!scanResult) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!explanation.trim() || explanation.trim().length < 8) {
      setError('Please describe why you believe this result may be a false positive (at least 8 characters).');
      return;
    }

    const saved = saveFeedback(
      {
        scanId: scanResult.id,
        scanType: scanResult.type,
        scanPreview:
          scanResult.type === 'message' ? scanResult.fullInput : scanResult.submittedUrl,
        riskScore: scanResult.riskScore,
        classification: scanResult.classification,
        category,
        explanation,
      },
      userId
    );

    setSubmitted(saved);
    setExplanation('');
    setIsOpen(false);
    if (onFeedbackSubmitted) {
      onFeedbackSubmitted(saved);
    }
  };

  if (submitted) {
    return (
      <div className="alert alert-success">
        <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>False-Positive Feedback Recorded:</strong> Thank you. Your feedback is saved
          locally for administrator review (does not automatically alter detection rules).
        </div>
      </div>
    );
  }

  return (
    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '12.5px', color: '#475569' }}>
          Believe a legitimate message or domain was flagged incorrectly?
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <MessageSquarePlus size={14} />
          <span>{isOpen ? 'Cancel Feedback' : 'Report False Positive'}</span>
        </button>
      </div>

      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="stack-md"
          style={{
            marginTop: '12px',
            padding: '14px',
            borderRadius: '10px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
          }}
        >
          <div>
            <label htmlFor={`fb-cat-${scanResult.id}`} className="field-label">
              Feedback Category
            </label>
            <select
              id={`fb-cat-${scanResult.id}`}
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {FEEDBACK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`fb-exp-${scanResult.id}`} className="field-label">
              Why does this appear legitimate? <span className="required-star">*</span>
            </label>
            <textarea
              id={`fb-exp-${scanResult.id}`}
              className="textarea"
              style={{ minHeight: '78px' }}
              placeholder="Explain context (e.g., official mutual fund statement, verified bank domain)..."
              value={explanation}
              onChange={(e) => {
                setExplanation(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <button type="submit" className="btn btn-primary btn-sm">
              Submit Feedback for Review
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
