import {
  classifyRiskScore,
  getRiskMeta,
  HEURISTIC_DISCLAIMER,
  normalizeRiskScore,
} from './riskScoring.js';
import { getRuleConfig } from '../utils/storage.js';

export const MIN_ACTIVE_URL_RULES = 2;

export const URL_RULES_META = [
  {
    id: 'ip_address_url',
    name: 'IP-Address-Based URL',
    category: 'Host Anomaly',
    defaultWeight: 30,
    severity: 'high',
    explanation: 'Flags links pointing directly to raw IPv4/IPv6 addresses instead of domain names.',
  },
  {
    id: 'url_shortener',
    name: 'URL Shortener Obfuscation',
    category: 'Destination Obfuscation',
    defaultWeight: 20,
    severity: 'medium',
    explanation: 'Detects known link shorteners (bit.ly, tinyurl.com, etc.) hiding the final domain.',
  },
  {
    id: 'deceptive_domain',
    name: 'Brand Impersonation / Typosquatting',
    category: 'Deceptive Domain',
    defaultWeight: 30,
    severity: 'high',
    explanation: 'Detects lookalike spellings, digit substitutions, or protected brand names in unofficial domains.',
  },
  {
    id: 'suspicious_domain_pattern',
    name: 'High-Risk TLD & Phishing Keywords',
    category: 'Domain Structure',
    defaultWeight: 20,
    severity: 'medium',
    explanation: 'Flags abused TLDs (.xyz, .top, .vip) and hype keywords (profit, vip-trade, kyc-update).',
  },
  {
    id: 'unusual_subdomains',
    name: 'Excessive or Unusual Subdomains',
    category: 'Domain Structure',
    defaultWeight: 18,
    severity: 'medium',
    explanation: 'Detects deeply nested subdomains (4+ levels) that disguise the real root domain.',
  },
  {
    id: 'unusual_characters',
    name: 'Punycode / Homoglyph / Embedded Digits',
    category: 'Character Obfuscation',
    defaultWeight: 22,
    severity: 'high',
    explanation: 'Detects Punycode (xn--), non-ASCII lookalikes, encoded paths, or digits inside words.',
  },
  {
    id: 'suspicious_url_structure',
    name: 'Suspicious URL Constructs',
    category: 'URL Structure',
    defaultWeight: 18,
    severity: 'medium',
    explanation: 'Detects @ host masking, long URLs, redirect/token/UPI query parameters, or non-standard ports.',
  },
  {
    id: 'insecure_http',
    name: 'Unencrypted HTTP Transport Signal',
    category: 'Transport Security',
    defaultWeight: 10,
    severity: 'medium',
    explanation: 'Signals missing HTTPS encryption (not proof of fraud on its own).',
  },
];

export function getUrlRulesWithConfig(overrideConfig = null) {
  const config = overrideConfig || getRuleConfig();
  const overrides = config.urlRules || {};

  return URL_RULES_META.map((rule) => {
    const custom = overrides[rule.id] || {};
    const enabled = typeof custom.enabled === 'boolean' ? custom.enabled : true;
    const weight =
      typeof custom.weight === 'number' && Number.isFinite(custom.weight)
        ? Math.max(5, Math.min(50, Math.round(custom.weight)))
        : rule.defaultWeight;

    return {
      ...rule,
      weight,
      enabled,
    };
  });
}

export const URL_HEURISTIC_DISCLAIMER =
  'Heuristic URL Analysis Only: ScamShield inspects URL syntax locally without visiting, fetching, or querying live threat-intelligence feeds. A low score does not guarantee a website is safe, and a high score indicates suspicious structural patterns rather than confirmed malicious status.';

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'ow.ly',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
  't.ly',
  'bit.do',
  'buff.ly',
  'lnkd.in',
]);

const HIGH_RISK_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'loan',
  'buzz',
  'club',
  'icu',
  'vip',
  'win',
  'gq',
  'tk',
  'ml',
  'cf',
  'ga',
  'work',
  'live',
  'pro',
  'cfd',
  'sbs',
]);

/**
 * Official financial / trading / payment brands commonly impersonated in India & globally,
 * paired with their known official root domains so legitimate official domains are not penalized.
 */
const PROTECTED_BRANDS = [
  { brand: 'zerodha', officialDomains: ['zerodha.com', 'kite.trade'] },
  { brand: 'groww', officialDomains: ['groww.in'] },
  { brand: 'upstox', officialDomains: ['upstox.com'] },
  { brand: 'angelone', officialDomains: ['angelone.in'] },
  { brand: 'binance', officialDomains: ['binance.com', 'binance.us'] },
  { brand: 'coinbase', officialDomains: ['coinbase.com'] },
  { brand: 'hdfcbank', officialDomains: ['hdfcbank.com'] },
  { brand: 'hdfc', officialDomains: ['hdfcbank.com', 'hdfc.com', 'hdfcfund.com'] },
  { brand: 'icicibank', officialDomains: ['icicibank.com'] },
  { brand: 'onlinesbi', officialDomains: ['onlinesbi.sbi', 'sbi.co.in'] },
  { brand: 'paytm', officialDomains: ['paytm.com', 'paytmmoney.com'] },
  { brand: 'phonepe', officialDomains: ['phonepe.com'] },
  { brand: 'sebi', officialDomains: ['sebi.gov.in'] },
  { brand: 'rbi', officialDomains: ['rbi.org.in'] },
  { brand: 'nseindia', officialDomains: ['nseindia.com'] },
  { brand: 'bseindia', officialDomains: ['bseindia.com'] },
  { brand: 'googlepay', officialDomains: ['pay.google.com'] },
  { brand: 'metamask', officialDomains: ['metamask.io'] },
];

const SUSPICIOUS_DOMAIN_KEYWORDS = [
  'profit',
  'double',
  'triple',
  'guaranteed',
  'vip-trade',
  'viptrade',
  'crypto-earn',
  'forex-signal',
  'bonus',
  'claim-reward',
  'kyc-update',
  'verify-account',
  'wealth-club',
  'fast-cash',
  'instant-loan',
  'trading-pro',
  'invest-now',
];

const SUSPICIOUS_QUERY_PARAMS = [
  'redirect',
  'next',
  'url',
  'returnurl',
  'token',
  'otp',
  'upi',
  'invite',
  'ref',
  'promo',
];

/**
 * Compute Damerau/Levenshtein edit distance for typosquatting checks.
 */
function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function normalizeLookalikes(str) {
  return str
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
    .replace(/vv/g, 'w')
    .replace(/rn/g, 'm');
}

function isIPv4(hostname) {
  const parts = hostname.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

function isIPv6(hostname) {
  return hostname.startsWith('[') && hostname.endsWith(']') && hostname.includes(':');
}

function getRootDomain(hostname) {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  // Handle common 2-level country TLDs like .co.in, .org.in, .gov.in
  const lastTwo = parts.slice(-2).join('.');
  if (['co.in', 'org.in', 'gov.in', 'ac.in', 'co.uk'].includes(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

/**
 * Parse a user-entered URL safely without making any network requests.
 *
 * @param {string} rawUrl
 */
export function parseUrlSafely(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Please enter a website URL to analyze.');
  }
  if (/\s/.test(trimmed)) {
    throw new Error('URL cannot contain spaces. Please check the link and try again.');
  }

  const dangerousSchemeMatch = trimmed.match(/^(javascript|data|vbscript|file):/i);
  if (dangerousSchemeMatch) {
    throw new Error(
      `Unsupported URL scheme "${dangerousSchemeMatch[1].toLowerCase()}:". Only http:// and https:// links are analyzed.`
    );
  }

  const hasExplicitProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasExplicitProtocol ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format. Please enter a valid link such as https://example.com.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Unsupported URL scheme "${parsed.protocol}". Only http:// and https:// links are analyzed.`);
  }

  if (!parsed.hostname || (!parsed.hostname.includes('.') && !isIPv6(parsed.hostname))) {
    throw new Error('URL must contain a valid domain name or IP address.');
  }

  return {
    parsed,
    submittedUrl: trimmed,
    normalizedUrl: parsed.href,
    hasExplicitProtocol,
  };
}

/**
 * Analyze a URL purely via client-side heuristic syntax and domain checks.
 * Never fetches, resolves DNS, or opens the submitted URL.
 *
 * @param {string} rawUrl
 * @param {object} [overrideConfig]
 */
export function analyzeUrl(rawUrl, overrideConfig = null) {
  const { parsed, submittedUrl, normalizedUrl, hasExplicitProtocol } = parseUrlSafely(rawUrl);
  const analyzedAt = new Date().toISOString();
  const hostname = parsed.hostname.toLowerCase();
  const rootDomain = getRootDomain(hostname);
  const labels = hostname.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] || '';

  const rulesList = getUrlRulesWithConfig(overrideConfig);
  const ruleMap = Object.fromEntries(rulesList.map((r) => [r.id, r]));
  const isRuleActive = (id) => ruleMap[id]?.enabled !== false;
  const getWeight = (id, fallback) => ruleMap[id]?.weight ?? fallback;

  const indicators = [];

  // 1. IP-address-based URL
  if (isRuleActive('ip_address_url') && (isIPv4(hostname) || isIPv6(hostname) || /^\d{8,12}$/.test(hostname))) {
    indicators.push({
      id: 'ip_address_url',
      name: 'IP-Address-Based URL',
      weight: getWeight('ip_address_url', 30),
      severity: 'high',
      evidence: hostname,
      explanation:
        'This link points directly to a raw IP address instead of a registered domain name. Legitimate financial platforms and regulated brokers use verified domain names.',
      recommendation:
        'Do not enter credentials or payment details on sites hosted on raw IP addresses.',
    });
  }

  // 2. URL shorteners
  if (isRuleActive('url_shortener') && (URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(rootDomain))) {
    indicators.push({
      id: 'url_shortener',
      name: 'URL Shortener Obfuscates Destination',
      weight: getWeight('url_shortener', 20),
      severity: 'medium',
      evidence: hostname,
      explanation:
        'Shortened links hide the true destination domain until clicked. Scammers use URL shorteners in Telegram, WhatsApp, and SMS messages to disguise fraudulent domains.',
      recommendation:
        'Do not click shortened links from unsolicited investment messages. Ask for or verify the full official domain.',
    });
  }

  // 3. Misspelled or deceptive / lookalike domains
  const domainCore = rootDomain.split('.')[0] || '';
  const normalizedDomainCore = normalizeLookalikes(domainCore);
  const deceptiveMatches = [];

  if (isRuleActive('deceptive_domain')) {
    for (const item of PROTECTED_BRANDS) {
      const isOfficial = item.officialDomains.some(
        (official) => hostname === official || hostname.endsWith(`.${official}`)
      );
      if (isOfficial) continue;

      if (hostname.includes(item.brand) || normalizedDomainCore.includes(item.brand)) {
        deceptiveMatches.push(`Contains "${item.brand}" outside official domain (${item.officialDomains[0]})`);
        continue;
      }

      const tokens = hostname
        .replace(/\.[a-z]{2,10}$/, '')
        .split(/[.-]/)
        .filter((t) => t.length >= 4);

      for (const token of tokens) {
        const normalizedToken = normalizeLookalikes(token);
        if (normalizedToken === item.brand && token !== item.brand) {
          deceptiveMatches.push(`Lookalike substitution "${token}" resembling "${item.brand}"`);
          break;
        }
        const dist = editDistance(normalizedToken, item.brand);
        if (item.brand.length >= 5 && dist > 0 && dist <= 2 && Math.abs(normalizedToken.length - item.brand.length) <= 2) {
          deceptiveMatches.push(`Possible typosquatting "${token}" close to "${item.brand}"`);
          break;
        }
      }
    }
  }

  if (deceptiveMatches.length > 0) {
    indicators.push({
      id: 'deceptive_domain',
      name: 'Potential Brand Impersonation or Lookalike Domain',
      weight: getWeight('deceptive_domain', 30),
      severity: 'high',
      evidence: deceptiveMatches.join('; '),
      explanation:
        'The domain appears to mimic, misspell, or embed a well-known financial or payment brand name on an unofficial domain.',
      recommendation:
        'Navigate to financial platforms only by typing their verified official domain directly or using official app stores.',
    });
  }

  // 4. Suspicious domain patterns (high-risk TLDs + scam investment keywords)
  if (isRuleActive('suspicious_domain_pattern')) {
    const domainPatternFindings = [];
    if (HIGH_RISK_TLDS.has(tld)) {
      domainPatternFindings.push(`High-risk/commonly abused top-level domain (.${tld})`);
    }
    const matchedDomainKeywords = SUSPICIOUS_DOMAIN_KEYWORDS.filter(
      (kw) => hostname.includes(kw) || parsed.pathname.toLowerCase().includes(kw)
    );
    if (matchedDomainKeywords.length > 0) {
      domainPatternFindings.push(`Promotional/phishing keywords in URL: ${matchedDomainKeywords.join(', ')}`);
    }
    const hyphenCount = (rootDomain.match(/-/g) || []).length;
    if (hyphenCount >= 2) {
      domainPatternFindings.push(`Multiple hyphens (${hyphenCount}) in root domain (${rootDomain})`);
    }

    if (domainPatternFindings.length > 0) {
      const configuredWeight = getWeight('suspicious_domain_pattern', 20);
      indicators.push({
        id: 'suspicious_domain_pattern',
        name: 'Suspicious Domain Pattern',
        weight: domainPatternFindings.length >= 2 ? Math.min(50, configuredWeight + 5) : configuredWeight,
        severity: domainPatternFindings.length >= 2 ? 'high' : 'medium',
        evidence: domainPatternFindings.join('; '),
        explanation:
          'Certain low-cost TLDs, multi-hyphenated domains, and hype keywords ("profit", "vip-trade", "kyc-update") frequently appear in disposable scam domains.',
        recommendation:
          'Verify the domain’s registration history and confirm whether it is listed on the official regulator or company website.',
      });
    }
  }

  // 5. Unusual subdomains
  if (isRuleActive('unusual_subdomains') && !isIPv4(hostname) && labels.length >= 4) {
    const subdomainPart = labels.slice(0, labels.length - 2).join('.');
    indicators.push({
      id: 'unusual_subdomains',
      name: 'Excessive or Unusual Subdomains',
      weight: getWeight('unusual_subdomains', 18),
      severity: 'medium',
      evidence: `${labels.length} domain levels (${subdomainPart})`,
      explanation:
        'Deeply nested subdomains are often used to make the start of a URL look trustworthy on mobile screens while hiding the actual root domain at the end.',
      recommendation:
        'Always read the root domain immediately before the first "/" (e.g., the last two labels before the path).',
    });
  }

  // 6. Unusual characters and misleading domain constructions
  if (isRuleActive('unusual_characters')) {
    const charFindings = [];
    if (hostname.includes('xn--')) {
      charFindings.push('Punycode IDN domain (xn--) which can mask homoglyph lookalike characters');
    }
    if (/[^\x00-\x7F]/.test(submittedUrl)) {
      charFindings.push('Non-ASCII / internationalized characters detected in URL');
    }
    if (/%[0-9a-fA-F]{2}/.test(parsed.pathname + parsed.search)) {
      charFindings.push('Percent-encoded characters present in URL path or query');
    }
    if (/[a-zA-Z][01345][a-zA-Z]/.test(domainCore)) {
      charFindings.push(`Digits embedded inside domain word (${domainCore})`);
    }

    if (charFindings.length > 0) {
      indicators.push({
        id: 'unusual_characters',
        name: 'Unusual Characters or Misleading Construction',
        weight: getWeight('unusual_characters', 22),
        severity: 'high',
        evidence: charFindings.join('; '),
        explanation:
          'Homoglyph characters, Punycode prefixes, or digits replacing letters (like "0" for "o") are used to trick users into misreading fake URLs.',
        recommendation:
          'Inspect each character of the domain carefully before trusting or bookmarking it.',
      });
    }
  }

  // 7. Suspicious URL structures
  if (isRuleActive('suspicious_url_structure')) {
    const structureFindings = [];
    if (submittedUrl.includes('@')) {
      structureFindings.push('Contains "@" symbol in authority section (can mask real destination host)');
    }
    if (normalizedUrl.length > 90) {
      structureFindings.push(`Unusually long URL (${normalizedUrl.length} characters)`);
    }
    if (parsed.pathname.includes('//')) {
      structureFindings.push('Repeated slashes "//" in URL path');
    }
    const flaggedParams = SUSPICIOUS_QUERY_PARAMS.filter((param) => parsed.searchParams.has(param));
    if (flaggedParams.length > 0) {
      structureFindings.push(`Sensitive or redirect query parameters: ${flaggedParams.join(', ')}`);
    }
    if (parsed.port && !['80', '443'].includes(parsed.port)) {
      structureFindings.push(`Non-standard web port (:${parsed.port})`);
    }

    if (structureFindings.length > 0) {
      const configuredWeight = getWeight('suspicious_url_structure', 18);
      indicators.push({
        id: 'suspicious_url_structure',
        name: 'Suspicious URL Structure',
        weight: structureFindings.length >= 2 ? Math.min(50, configuredWeight + 4) : configuredWeight,
        severity: structureFindings.length >= 2 ? 'high' : 'medium',
        evidence: structureFindings.join('; '),
        explanation:
          'Deceptive URL constructs such as "@" userinfo masking, non-standard ports, or redirect/token query parameters are common in phishing links.',
        recommendation:
          'Avoid interacting with links containing "@" redirection tricks or suspicious token/redirect parameters.',
      });
    }
  }

  // 8. HTTP vs HTTPS as a security signal, not proof of fraud
  const isHttp = parsed.protocol === 'http:';
  if (isRuleActive('insecure_http') && isHttp && hasExplicitProtocol) {
    indicators.push({
      id: 'insecure_http',
      name: 'Unencrypted HTTP Transport (Security Signal)',
      weight: getWeight('insecure_http', 10),
      severity: 'medium',
      evidence: 'Uses http:// instead of https://',
      explanation:
        'This link uses unencrypted HTTP rather than HTTPS. While HTTP alone is not proof of fraud, no legitimate financial or login portal should transmit sensitive data without HTTPS encryption. Conversely, HTTPS only encrypts traffic—scam sites routinely use HTTPS too.',
      recommendation:
        'Never enter passwords, OTPs, PAN/Aadhaar, or payment details on an HTTP-only page.',
    });
  }

  const rawSum = indicators.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = normalizeRiskScore(rawSum, 55);
  const classification = classifyRiskScore(riskScore);
  const riskMeta = getRiskMeta(classification);

  const recommendations = [];
  const seen = new Set();
  for (const ind of indicators) {
    if (!seen.has(ind.recommendation)) {
      seen.add(ind.recommendation);
      recommendations.push(ind.recommendation);
    }
  }
  if (recommendations.length === 0) {
    recommendations.push(
      'Structural syntax appears clean, but HTTPS and a clean URL structure do not prove a site is legitimate.',
      'Before investing, verify the company’s regulatory status on SEBI / RBI directories independently.'
    );
  }

  return {
    id: `url_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'url',
    submittedUrl,
    normalizedUrl,
    hostname,
    rootDomain,
    protocol: parsed.protocol.replace(':', '').toUpperCase(),
    riskScore,
    classification,
    riskMeta,
    detectedIndicators: indicators,
    recommendations,
    disclaimer: `${HEURISTIC_DISCLAIMER} ${URL_HEURISTIC_DISCLAIMER}`,
    analyzedAt,
  };
}
