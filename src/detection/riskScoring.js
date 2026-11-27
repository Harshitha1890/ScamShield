/**
 * Shared heuristic risk scoring, normalization, and classification utilities.
 * Note: Scores represent heuristic risk indicators based on pattern rules,
 * not verified probabilities of fraud.
 */

export const RISK_LEVELS = {
  LOW: 'Low Risk',
  SUSPICIOUS: 'Suspicious',
  HIGH: 'High Risk',
};

export const HEURISTIC_DISCLAIMER =
  'Heuristic Risk Indicator: This score reflects automated pattern matching against known scam indicators. It is not a verified probability of fraud or an official threat-intelligence verdict.';

/**
 * Normalize a raw weighted score into a bounded 0-100 scale using
 * diminishing-returns saturation so multiple overlapping rules cannot
 * inflate scores past 100 or misclassify single weak signals.
 *
 * @param {number} effectiveRawScore
 * @param {number} [scaleFactor=60]
 * @returns {number} Integer between 0 and 100
 */
export function normalizeRiskScore(effectiveRawScore, scaleFactor = 60) {
  if (!Number.isFinite(effectiveRawScore) || effectiveRawScore <= 0) {
    return 0;
  }
  const normalized = Math.round(100 * (1 - Math.exp(-effectiveRawScore / scaleFactor)));
  return Math.max(0, Math.min(100, normalized));
}

/**
 * Classify a 0-100 risk score into Low Risk, Suspicious, or High Risk.
 *
 * @param {number} score
 * @returns {'Low Risk' | 'Suspicious' | 'High Risk'}
 */
export function classifyRiskScore(score) {
  if (score >= 60) {
    return RISK_LEVELS.HIGH;
  }
  if (score >= 25) {
    return RISK_LEVELS.SUSPICIOUS;
  }
  return RISK_LEVELS.LOW;
}

/**
 * Return UI metadata associated with a risk classification.
 *
 * @param {string} classification
 */
export function getRiskMeta(classification) {
  switch (classification) {
    case RISK_LEVELS.HIGH:
      return {
        label: RISK_LEVELS.HIGH,
        tone: 'high',
        summary: 'Multiple strong scam indicators detected. Do not transfer funds or share credentials.',
      };
    case RISK_LEVELS.SUSPICIOUS:
      return {
        label: RISK_LEVELS.SUSPICIOUS,
        tone: 'suspicious',
        summary: 'Notable risk patterns found. Verify independently through official channels before acting.',
      };
    default:
      return {
        label: RISK_LEVELS.LOW,
        tone: 'low',
        summary: 'No strong scam indicators detected by heuristic rules. Stay vigilant and verify sources.',
      };
  }
}
