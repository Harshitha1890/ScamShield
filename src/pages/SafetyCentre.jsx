import { useMemo, useState } from 'react';
import { ExternalLink, PhoneCall, ShieldAlert } from 'lucide-react';
import { INDIA_CYBERCRIME_GUIDANCE } from '../data/sampleData.js';
import { getAwarenessArticles } from '../utils/storage.js';

export default function SafetyCentre({ historyVersion }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const publishedArticles = useMemo(() => {
    void historyVersion;
    return getAwarenessArticles({ publishedOnly: true });
  }, [historyVersion]);

  const categories = useMemo(() => {
    const cats = new Set(publishedArticles.map((a) => a.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [publishedArticles]);

  const visibleArticles = useMemo(() => {
    if (selectedCategory === 'All') return publishedArticles;
    return publishedArticles.filter((a) => a.category === selectedCategory);
  }, [publishedArticles, selectedCategory]);

  return (
    <div className="stack-lg">
      <section className="cybercrime-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <div>
            <div className="sidebar-status-pill" style={{ marginBottom: '10px' }}>
              <ShieldAlert size={13} />
              <span>India Cybercrime Response Guidance</span>
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700 }}>
              Targeted by an Investment Scam or Lost Money? Act Immediately
            </h2>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '13.5px', maxWidth: '700px' }}>
              ScamShield does not file complaints on your behalf. Use India’s official National
              Cyber Crime Reporting Portal and the <strong>1930</strong> helpline directly to report
              financial fraud.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href={INDIA_CYBERCRIME_GUIDANCE.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-teal"
            >
              <span>Open Official Cybercrime Portal</span>
              <ExternalLink size={16} />
            </a>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 14px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                fontWeight: 700,
              }}
            >
              <PhoneCall size={16} color="#5eead4" />
              <span>Helpline: {INDIA_CYBERCRIME_GUIDANCE.helpline}</span>
            </div>
          </div>
        </div>

        <div className="stack-md">
          {INDIA_CYBERCRIME_GUIDANCE.steps.map((step) => (
            <div className="cybercrime-step" key={step.stepNumber}>
              <div className="step-number">{step.stepNumber}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14.5px', marginBottom: '3px' }}>
                  {step.title}
                </div>
                <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{step.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-md">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
              Scam Awareness & Prevention Library ({visibleArticles.length})
            </h2>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
              Understand how common digital investment scams operate, spot early warning signs, and
              protect your funds.
            </p>
          </div>

          {categories.length > 1 && (
            <div className="tab-group" role="tablist" aria-label="Filter articles by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {visibleArticles.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <h4>No published awareness articles available</h4>
              <p>Published educational guides managed in the Admin Panel will appear here.</p>
            </div>
          </div>
        ) : (
          <div className="awareness-grid">
            {visibleArticles.map((topic) => (
              <article className="awareness-card" key={topic.id}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', marginBottom: '2px' }}>
                      {topic.category}
                    </div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                      {topic.title}
                    </h3>
                  </div>
                  <span className="awareness-badge">{topic.badge}</span>
                </div>

                <div>
                  <div className="awareness-section-label">What It Is</div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#334155' }}>{topic.whatItIs}</p>
                </div>

                <div>
                  <div className="awareness-section-label">How It Works</div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#334155' }}>{topic.howItWorks}</p>
                </div>

                {topic.warningSigns?.length > 0 && (
                  <div>
                    <div className="awareness-section-label">Warning Signs</div>
                    <ul className="bullet-list">
                      {topic.warningSigns.map((sign, i) => (
                        <li key={i}>{sign}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {topic.protection?.length > 0 && (
                  <div>
                    <div className="awareness-section-label">How to Protect Yourself</div>
                    <ul className="bullet-list">
                      {topic.protection.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
