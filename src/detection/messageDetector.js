import {
  classifyRiskScore,
  getRiskMeta,
  HEURISTIC_DISCLAIMER,
  normalizeRiskScore,
} from './riskScoring.js';
import { getRuleConfig } from '../utils/storage.js';

export const MIN_ACTIVE_MESSAGE_RULES = 3;

/**
 * Negation prefixes that indicate a legitimate risk disclaimer rather than a guarantee.
 */
const NEGATION_PREFIX_RE =
  /\b(not|no|never|without|cannot|can't|aren't|isn't|doesn't|don't)\s+(be\s+)?$/i;

/**
 * Legitimate financial disclosure patterns used for context-aware mitigation.
 */
const LEGITIMATE_DISCLOSURE_PATTERNS = [
  /subject to market risks?/i,
  /read (all )?(the )?(scheme|offer) (related )?documents? carefully/i,
  /past performance (is|may) not (be )?(indicative|a guarantee)/i,
  /returns are not guaranteed/i,
  /mutual fund investments are subject to/i,
  /for educational purposes only/i,
];

/**
 * Rule definitions covering all 15 required investment scam indicators.
 * Overlapping rules share a `group` with a per-group cap to prevent
 * artificial score inflation while still surfacing every individual indicator.
 */
const MESSAGE_RULES = [
  {
    id: 'guaranteed_returns',
    name: 'Guaranteed Returns Claim',
    category: 'Profit & Return Claims',
    group: 'returns_guarantee',
    weight: 25,
    severity: 'high',
    explanation:
      'Legitimate market-linked investments (stocks, mutual funds, crypto, forex) never guarantee fixed or risk-free returns. Phrases promising "guaranteed" or "100% safe" profits are a primary hallmark of investment fraud.',
    recommendation:
      'Reject any offer promising guaranteed or risk-free market returns. Verify regulated products directly on SEBI or official fund house portals.',
    patterns: [
      /\b(100%\s*)?(guaranteed|assured|risk[\s-]?free|fixed|sure[\s-]?shot|zero[\s-]?loss)\s+(returns?|profits?|income|payouts?|gains?|earnings?)\b/gi,
      /\b(returns?|profits?)\s+(are\s+)?(100%\s*)?(guaranteed|assured)\b/gi,
      /\bguarantee(d)?\s+(daily|weekly|monthly)?\s*(return|profit|payout|income)\b/gi,
    ],
    ignoreIfNegated: true,
  },
  {
    id: 'unrealistic_profit_promises',
    name: 'Unrealistic Profit Promises',
    category: 'Profit & Return Claims',
    group: 'profit_magnitude',
    weight: 25,
    severity: 'high',
    explanation:
      'Promises of extraordinary returns (such as 50%–500% in days, huge daily passive income, or turning a small deposit into a large payout quickly) are mathematically unsustainable and characteristic of Ponzi or advance-fee scams.',
    recommendation:
      'Compare promised returns against realistic market benchmarks (typically 8%–15% annually for equities). Treat rapid multi-fold payouts as red flags.',
    patterns: [
      /\b(earn|make|get|receive|win)\s+(₹|rs\.?|inr|\$|usd)?\s*\d[\d,.]*(k|lakh|lakhs|cr)?\s+(daily|per\s+day|every\s+day|weekly|in\s+\d+\s+(hours?|hrs?|days?|weeks?))\b/gi,
      /\b\d{2,4}\s*%\s*(daily|weekly|monthly|per\s+day|per\s+week|return|profit|roi)\b/gi,
      /\b(huge|massive|insane|unbelievable|instant)\s+(profits?|returns?|payouts?|roi)\b/gi,
    ],
    customMatcher: detectLargeMultiplierPromise,
  },
  {
    id: 'double_triple_money',
    name: 'Claims of Doubling or Tripling Money',
    category: 'Profit & Return Claims',
    group: 'profit_magnitude',
    weight: 25,
    severity: 'high',
    explanation:
      'Claims that your capital will double, triple, or multiply within hours or days are classic bait used in social-media money-flipping and fraudulent trading schemes.',
    recommendation:
      'Never send money to anyone claiming they can double or multiply your funds in a short timeframe.',
    patterns: [
      /\b(double|triple|quadruple|2x|3x|5x|10x)\s+(your\s+)?(money|investment|capital|funds|amount|cash|deposit|crypto)\b/gi,
      /\b(money|investment|deposit)\s+(will\s+)?(double|triple|2x|3x)\b/gi,
    ],
  },
  {
    id: 'urgency_pressure',
    name: 'Urgency & Pressure Tactics',
    category: 'Social Engineering',
    group: 'urgency',
    weight: 15,
    severity: 'medium',
    explanation:
      'Scammers create artificial urgency ("act now", "immediately", "today only") to rush victims into paying before they can pause, consult family, or verify legitimacy.',
    recommendation:
      'Slow down. Legitimate investment institutions never pressure you to transfer money immediately over chat.',
    patterns: [
      /\b(act\s+now|join\s+now|invest\s+(today|now)|pay\s+now|hurry(\s+up)?|immediately|urgent|right\s+now|don't\s+miss|before\s+it'?s?\s+too\s+late)\b/gi,
      /\b(invest|deposit|pay|join|register|send)\b[\w\s₹$.,]{0,35}\b(today|now|immediately)\b/gi,
      /\bwithin\s+\d+\s+(minutes?|mins?|hours?|hrs?|days?)\b/gi,
    ],
  },
  {
    id: 'limited_time_offer',
    name: 'Limited-Time or Exclusive Slot Offer',
    category: 'Social Engineering',
    group: 'urgency',
    weight: 15,
    severity: 'medium',
    explanation:
      'Fake scarcity phrases like "limited slots", "only 5 seats left", or "VIP offer expires tonight" manufacture FOMO (fear of missing out) to bypass critical thinking.',
    recommendation:
      'Treat countdowns and "limited VIP slots" in investment pitches as manipulation tactics.',
    patterns: [
      /\b(limited\s+(slots?|seats?|spots?|time|offer|period)|only\s+\d+\s+(slots?|seats?|spots?)\s+left|last\s+chance|offer\s+(ends|expires)\s+(today|soon|tonight)|exclusive\s+vip\s+offer)\b/gi,
    ],
  },
  {
    id: 'advance_fee_request',
    name: 'Advance Fee to Unlock Profits',
    category: 'Financial Extraction',
    group: 'advance_fee',
    weight: 20,
    severity: 'high',
    explanation:
      'Demanding an upfront "registration fee", "withdrawal tax", "verification charge", or "unlock fee" before releasing promised profits is the defining pattern of advance-fee fraud.',
    recommendation:
      'Never pay an upfront fee, tax, or deposit to withdraw earnings. Legitimate platforms deduct applicable fees or taxes from settled funds—never via separate advance transfers.',
    patterns: [
      /\b(pay|send|deposit|transfer)\s+(a\s+|the\s+)?(small\s+)?(registration|activation|withdrawal|processing|unlock|verification|tax|gst|commission|membership)\s+(fee|charge|charges|amount|deposit)\b/gi,
      /\b(fee|charge|tax|deposit)\s+(now\s+)?to\s+(unlock|release|claim|withdraw|activate)\s+(your\s+)?(profit|profits|returns|payout|withdrawal|earnings|account)\b/gi,
      /\bunlock\s+(your\s+)?(guaranteed\s+)?(profit|profits|earnings|payout|funds)\b/gi,
    ],
  },
  {
    id: 'personal_upi_or_account_transfer',
    name: 'Transfer to Personal Account or Unknown UPI ID',
    category: 'Financial Extraction',
    group: 'payment_request',
    weight: 20,
    severity: 'high',
    explanation:
      'Asking investors to transfer money directly to an individual bank account, personal UPI ID, or unverified wallet bypasses regulated escrow/brokerage channels and makes recovery very difficult.',
    recommendation:
      'Never transfer investment capital to personal bank accounts or unknown UPI handles (@okaxis, @ybl, @paytm, etc.) shared over chat.',
    patterns: [
      /\b(send|transfer|pay|deposit)\s+(money|funds|amount|rs\.?|₹)?\s*(to|via|on)\s+(this\s+)?(personal\s+(account|bank)|upi(\s+id)?|gpay|phonepe|paytm)\b/gi,
      /\b[a-z0-9._-]{3,}@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|fbl)\b/gi,
      /\b(account\s+no\.?|a\/c\s+no\.?|ifsc)\b/gi,
    ],
  },
  {
    id: 'suspicious_payment_request',
    name: 'Suspicious Payment Request',
    category: 'Financial Extraction',
    group: 'payment_request',
    weight: 20,
    severity: 'high',
    explanation:
      'Direct instructions in a message to send crypto, gift cards, or immediate deposits to an agent or manager indicate an unverified and potentially fraudulent payment flow.',
    recommendation:
      'Only fund investments through official, verified app interfaces or regulated payment gateways—never via direct agent instructions.',
    patterns: [
      /\b(send|transfer|deposit|pay)\s+(usdt|bitcoin|btc|eth|crypto|gift\s*card|money|funds)\s+(to|now|immediately|at)\b/gi,
      /\bsend\s+payment\s+(screenshot|proof|receipt)\b/gi,
      /\b(minimum\s+deposit|initial\s+investment)\s*(of|:)?\s*(₹|rs\.?|\$)\s*\d+/gi,
    ],
  },
  {
    id: 'otp_request',
    name: 'Request for OTP / Verification Code',
    category: 'Credential & Data Theft',
    group: 'sensitive_info',
    weight: 25,
    severity: 'high',
    explanation:
      'Asking for a One-Time Password (OTP) or security code allows attackers to authorize unauthorized bank transfers or hijack accounts.',
    recommendation:
      'Never share an OTP, MPIN, or verification code with anyone—even someone claiming to be bank support or an investment advisor.',
    patterns: [
      /\b(share|send|provide|enter|tell|forward|give)\s+(me\s+|us\s+)?(your\s+)?(otp|one[\s-]?time[\s-]?password|verification\s+code|security\s+code|2fa\s+code)\b/gi,
      /\botp\s+(for|to)\s+(verify|verification|kyc|withdrawal|claim)\b/gi,
    ],
  },
  {
    id: 'banking_credentials_request',
    name: 'Request for Banking Credentials',
    category: 'Credential & Data Theft',
    group: 'sensitive_info',
    weight: 25,
    severity: 'high',
    explanation:
      'Requests for internet banking passwords, ATM PINs, CVV numbers, card details, or UPI PINs are unambiguous indicators of credential theft and phishing.',
    recommendation:
      'Never disclose PINs, CVVs, passwords, or remote-access codes. Banks and SEBI-registered brokers never ask for these.',
    patterns: [
      /\b(share|send|provide|enter|give|update)\s+(your\s+)?(bank(ing)?\s+(password|login|credentials?|details)|atm\s*pin|upi\s*pin|mpin|cvv|card\s+number|debit\s+card|credit\s+card|netbanking)\b/gi,
      /\b(pin|cvv|netbanking\s+password|seed\s+phrase|recovery\s+phrase|private\s+key)\b/gi,
    ],
  },
  {
    id: 'personal_info_request',
    name: 'Sensitive Personal / KYC Data Request',
    category: 'Credential & Data Theft',
    group: 'sensitive_info',
    weight: 20,
    severity: 'medium',
    explanation:
      'Soliciting Aadhaar, PAN, passport copies, or sensitive personal KYC details over informal messaging channels exposes you to identity theft and mule-account fraud.',
    recommendation:
      'Complete KYC only inside verified, official apps or portals—never by sending identity documents over chat.',
    patterns: [
      /\b(send|share|upload|submit)\s+(your\s+)?(aadhaar|aadhar|pan\s*card|pan\s+number|kyc\s+documents?|bank\s+statement|selfie\s+with\s+id)\b/gi,
      /\b(aadhaar|aadhar|pan\s+card)\s+(details|photo|copy|number)\s+(here|on\s+whatsapp|on\s+telegram)\b/gi,
    ],
  },
  {
    id: 'telegram_group_invite',
    name: 'Suspicious Telegram Group Invitation',
    category: 'Off-Platform Redirection',
    group: 'external_group',
    weight: 10,
    severity: 'medium',
    explanation:
      'Fraudsters frequently funnel victims from Instagram ads or DMs into closed Telegram "VIP signal" or "trading" groups where fake profit screenshots are staged.',
    recommendation:
      'Be cautious of unsolicited Telegram investment groups, especially those claiming insider tips or VIP trading calls.',
    patterns: [
      /\b(join|click|message|dm)\s+(our\s+|the\s+)?(vip\s+|free\s+|paid\s+|official\s+)?telegram\s*(group|channel|vip|admin|link)?\b/gi,
      /(?:https?:\/\/)?(?:t\.me|telegram\.me|telegram\.dog)\/[a-zA-Z0-9_+/]+/gi,
    ],
  },
  {
    id: 'whatsapp_group_invite',
    name: 'Suspicious WhatsApp Group Invitation',
    category: 'Off-Platform Redirection',
    group: 'external_group',
    weight: 10,
    severity: 'medium',
    explanation:
      'Scammers use WhatsApp "stock mentoring" or "VIP trading" groups populated with bot/accomplice accounts to build false social proof.',
    recommendation:
      'Avoid unverified WhatsApp investment communities and never install APK trading apps shared inside group chats.',
    patterns: [
      /\b(join|click|message|dm)\s+(our\s+|the\s+)?(vip\s+|free\s+|paid\s+|official\s+)?whatsapp\s*(group|channel|community|admin|number)?\b/gi,
      /(?:https?:\/\/)?(?:chat\.whatsapp\.com|wa\.me)\/[a-zA-Z0-9_+/]+/gi,
    ],
  },
  {
    id: 'institution_impersonation',
    name: 'Potential Financial Institution Impersonation',
    category: 'Authority & Platform Risk',
    group: 'impersonation',
    weight: 20,
    severity: 'high',
    explanation:
      'Scammers falsely claim affiliation with SEBI, RBI, NSE, BSE, or major banks/brokers (such as SBI, HDFC, ICICI, Zerodha, Groww, Upstox, Binance) to appear credible.',
    recommendation:
      'Verify any claimed registration number independently on SEBI’s official intermediary directory (sebi.gov.in) rather than trusting badges or certificates sent in chat.',
    patterns: [
      /\b(sebi|rbi|nse|bse|sbi|hdfc|icici|zerodha|groww|upstox|angel\s*one|binance|coinbase)\s+(approved|certified|verified|partner|official|vip\s+desk|institutional\s+account|block\s+trade)\b/gi,
      /\b(official|authorized|verified)\s+(partner|representative|advisor|desk)\s+(of|from)\s+(sebi|rbi|nse|bse|sbi|hdfc|icici|zerodha|groww)\b/gi,
      /\b(rbi|sebi)\s+(clearance|approval|tax|certificate)\b/gi,
    ],
  },
  {
    id: 'unverified_investment_platform',
    name: 'Unverified Trading App / Insider Scheme Signals',
    category: 'Authority & Platform Risk',
    group: 'impersonation',
    weight: 15,
    severity: 'medium',
    explanation:
      'References to downloading private APK trading apps, "block deal" institutional apps, or secret AI/algo bots outside official app stores are common in fake trading-app scams.',
    recommendation:
      'Only install financial apps from verified official app stores and cross-check the publisher against the broker’s official website.',
    patterns: [
      /\b(download|install)\s+(our\s+|the\s+)?(vip\s+|special\s+|private\s+)?(apk|trading\s+app|investment\s+app|platform\s+link)\b/gi,
      /\b(secret|insider|ai\s+trading\s+bot|algo\s+bot|block\s+trading|ipo\s+allotment\s+quota|institutional\s+trading\s+account)\b/gi,
      /\.apk\b/gi,
    ],
  },
];

/**
 * Detect unrealistic numeric multiplier claims such as "Invest ₹5,000 ... receive ₹25,000 in 7 days".
 *
 * @param {string} text
 * @returns {string[]}
 */
function detectLargeMultiplierPromise(text) {
  const matches = [];
  const investReceiveRe =
    /(?:invest|deposit|pay|start\s+with)\s*(?:₹|rs\.?|inr|\$)?\s*([\d,]+(?:\.\d+)?)\b[\s\S]{0,60}?\b(?:receive|get|earn|return|make|profit)\s*(?:₹|rs\.?|inr|\$)?\s*([\d,]+(?:\.\d+)?)\b/gi;

  let match;
  while ((match = investReceiveRe.exec(text)) !== null) {
    const invested = Number(match[1].replace(/,/g, ''));
    const promised = Number(match[2].replace(/,/g, ''));
    if (invested > 0 && promised >= invested * 1.8) {
      matches.push(match[0].trim());
    }
  }
  return matches;
}

const GROUP_CAPS = {
  returns_guarantee: 25,
  profit_magnitude: 30,
  urgency: 20,
  advance_fee: 20,
  payment_request: 28,
  sensitive_info: 40,
  external_group: 15,
  impersonation: 28,
};

/**
 * Return metadata for all message detection rules merged with stored admin overrides.
 */
export function getMessageRulesWithConfig(overrideConfig = null) {
  const config = overrideConfig || getRuleConfig();
  const overrides = config.messageRules || {};

  return MESSAGE_RULES.map((rule) => {
    const custom = overrides[rule.id] || {};
    const enabled = typeof custom.enabled === 'boolean' ? custom.enabled : true;
    const weight =
      typeof custom.weight === 'number' && Number.isFinite(custom.weight)
        ? Math.max(5, Math.min(50, Math.round(custom.weight)))
        : rule.weight;

    return {
      id: rule.id,
      name: rule.name,
      category: rule.category,
      group: rule.group,
      defaultWeight: rule.weight,
      weight,
      enabled,
      severity: rule.severity,
      explanation: rule.explanation,
    };
  });
}

/**
 * Analyze a user-submitted investment message using context-aware weighted rules.
 *
 * @param {string} rawMessage
 * @param {object} [overrideConfig] Optional rule override config
 * @returns {object} Detailed analysis result
 */
export function analyzeMessage(rawMessage, overrideConfig = null) {
  const message = (rawMessage || '').trim();
  const analyzedAt = new Date().toISOString();

  if (!message) {
    throw new Error('Please enter or paste an investment message to analyze.');
  }

  const config = overrideConfig || getRuleConfig();
  const ruleOverrides = config.messageRules || {};

  const detectedIndicators = [];
  const groupScores = {};
  const allMatchedPhrases = new Set();

  for (const rule of MESSAGE_RULES) {
    const custom = ruleOverrides[rule.id] || {};
    const isEnabled = typeof custom.enabled === 'boolean' ? custom.enabled : true;
    if (!isEnabled) {
      continue;
    }

    const activeWeight =
      typeof custom.weight === 'number' && Number.isFinite(custom.weight)
        ? Math.max(5, Math.min(50, Math.round(custom.weight)))
        : rule.weight;

    const matchedSnippets = new Set();

    for (const pattern of rule.patterns) {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(message)) !== null) {
        if (rule.ignoreIfNegated) {
          const prefixWindow = message.slice(Math.max(0, match.index - 32), match.index);
          if (NEGATION_PREFIX_RE.test(prefixWindow)) {
            continue;
          }
        }
        matchedSnippets.add(match[0].trim());
      }
    }

    if (typeof rule.customMatcher === 'function') {
      const customMatches = rule.customMatcher(message);
      for (const item of customMatches) {
        matchedSnippets.add(item);
      }
    }

    if (matchedSnippets.size > 0) {
      const phrases = Array.from(matchedSnippets);
      phrases.forEach((p) => allMatchedPhrases.add(p));

      const currentGroupScore = groupScores[rule.group] || 0;
      const baseCap = GROUP_CAPS[rule.group] ?? rule.weight;
      const effectiveCap = Math.max(baseCap, activeWeight);
      groupScores[rule.group] = Math.min(effectiveCap, currentGroupScore + activeWeight);

      detectedIndicators.push({
        id: rule.id,
        name: rule.name,
        category: rule.category,
        weight: activeWeight,
        severity: rule.severity,
        matchedPhrases: phrases,
        explanation: rule.explanation,
        recommendation: rule.recommendation,
      });
    }
  }

  // Context-aware mitigation for standard regulatory disclaimers when no severe extraction indicators exist
  const matchedDisclosures = LEGITIMATE_DISCLOSURE_PATTERNS.filter((re) => re.test(message));
  const hasSevereFinancialOrCredentialRisk = detectedIndicators.some((ind) =>
    [
      'otp_request',
      'banking_credentials_request',
      'advance_fee_request',
      'personal_upi_or_account_transfer',
      'double_triple_money',
    ].includes(ind.id)
  );

  let effectiveRawScore = Object.values(groupScores).reduce((sum, val) => sum + val, 0);

  let contextNote = null;
  if (matchedDisclosures.length > 0 && !hasSevereFinancialOrCredentialRisk && effectiveRawScore > 0) {
    effectiveRawScore = Math.max(0, effectiveRawScore - 15);
    contextNote =
      'Standard market-risk disclosure language was detected, slightly reducing the heuristic score, though remaining warning indicators should still be reviewed.';
  } else if (matchedDisclosures.length > 0 && detectedIndicators.length === 0) {
    contextNote =
      'Message contains standard market-risk disclosure language and no suspicious scam indicators.';
  }

  const riskScore = normalizeRiskScore(effectiveRawScore);
  const classification = classifyRiskScore(riskScore);
  const riskMeta = getRiskMeta(classification);

  // Build deduplicated, prioritized safety recommendations
  const recommendations = [];
  const seenRecs = new Set();
  for (const indicator of detectedIndicators) {
    if (!seenRecs.has(indicator.recommendation)) {
      seenRecs.add(indicator.recommendation);
      recommendations.push(indicator.recommendation);
    }
  }

  if (recommendations.length === 0) {
    recommendations.push(
      'Even when no red flags are detected, verify the sender’s identity and check SEBI registration before investing.',
      'Never share OTPs, banking PINs, or transfer money to personal accounts.'
    );
  }

  return {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'message',
    inputPreview: message.length > 140 ? `${message.slice(0, 140)}...` : message,
    fullInput: message,
    riskScore,
    effectiveRawScore,
    classification,
    riskMeta,
    detectedIndicators,
    detectedPhrases: Array.from(allMatchedPhrases),
    recommendations,
    contextNote,
    disclaimer: HEURISTIC_DISCLAIMER,
    analyzedAt,
  };
}
