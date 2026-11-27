import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessage } from '../src/detection/messageDetector.js';
import { analyzeUrl, parseUrlSafely } from '../src/detection/urlDetector.js';
import { classifyRiskScore, normalizeRiskScore, RISK_LEVELS } from '../src/detection/riskScoring.js';
import { SAMPLE_MESSAGES, SAMPLE_URLS } from '../src/data/sampleData.js';

test('normalizeRiskScore bounds values cleanly between 0 and 100', () => {
  assert.equal(normalizeRiskScore(0), 0);
  assert.equal(normalizeRiskScore(-10), 0);
  const mid = normalizeRiskScore(60);
  assert.ok(mid > 50 && mid < 80);
  const extreme = normalizeRiskScore(500);
  assert.ok(extreme <= 100 && extreme >= 95);
});

test('classifyRiskScore assigns expected thresholds', () => {
  assert.equal(classifyRiskScore(0), RISK_LEVELS.LOW);
  assert.equal(classifyRiskScore(24), RISK_LEVELS.LOW);
  assert.equal(classifyRiskScore(25), RISK_LEVELS.SUSPICIOUS);
  assert.equal(classifyRiskScore(59), RISK_LEVELS.SUSPICIOUS);
  assert.equal(classifyRiskScore(60), RISK_LEVELS.HIGH);
  assert.equal(classifyRiskScore(100), RISK_LEVELS.HIGH);
});

test('Message Detector: Sample 1 suspicious investment triggers High Risk and expected indicators', () => {
  const result = analyzeMessage(SAMPLE_MESSAGES[0].text);
  assert.equal(result.classification, RISK_LEVELS.HIGH);
  assert.ok(result.riskScore >= 60);

  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('guaranteed_returns'));
  assert.ok(ids.includes('unrealistic_profit_promises'));
  assert.ok(ids.includes('urgency_pressure'));
  assert.ok(ids.includes('limited_time_offer'));
  assert.ok(ids.includes('telegram_group_invite'));
});

test('Message Detector: Sample 2 suspicious payment request triggers High Risk and advance fee', () => {
  const result = analyzeMessage(SAMPLE_MESSAGES[1].text);
  assert.equal(result.classification, RISK_LEVELS.HIGH);
  assert.ok(result.riskScore >= 60);

  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('double_triple_money'));
  assert.ok(ids.includes('advance_fee_request'));
  assert.ok(ids.includes('guaranteed_returns'));
});

test('Message Detector: Sample 3 legitimate mutual fund disclosure stays Low Risk', () => {
  const result = analyzeMessage(SAMPLE_MESSAGES[2].text);
  assert.equal(result.classification, RISK_LEVELS.LOW);
  assert.equal(result.riskScore, 0);
  assert.equal(result.detectedIndicators.length, 0);
});

test('Message Detector: Negated guarantee does not trigger guaranteed_returns', () => {
  const result = analyzeMessage(
    'Our equity mutual fund returns are not guaranteed and past performance is subject to market risks.'
  );
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(!ids.includes('guaranteed_returns'));
  assert.equal(result.classification, RISK_LEVELS.LOW);
});

test('Message Detector: Detects OTP, banking credentials, personal UPI, and impersonation', () => {
  const result = analyzeMessage(
    'SEBI approved VIP desk: Share your OTP and netbanking password or send ₹2,000 to scammer@okaxis on WhatsApp group wa.me/12345'
  );
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('institution_impersonation'));
  assert.ok(ids.includes('otp_request'));
  assert.ok(ids.includes('banking_credentials_request'));
  assert.ok(ids.includes('personal_upi_or_account_transfer'));
  assert.ok(ids.includes('whatsapp_group_invite'));
  assert.equal(result.classification, RISK_LEVELS.HIGH);
});

test('Message Detector: Rejects empty input', () => {
  assert.throws(() => analyzeMessage('   '), /Please enter/);
});

test('URL Detector: Illustrative safe domain returns Low Risk', () => {
  const result = analyzeUrl(SAMPLE_URLS[0].url);
  assert.equal(result.classification, RISK_LEVELS.LOW);
  assert.equal(result.riskScore, 0);
  assert.equal(result.detectedIndicators.length, 0);
});

test('URL Detector: Official protected domain is not flagged as impersonation', () => {
  const result = analyzeUrl('https://zerodha.com/charges');
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(!ids.includes('deceptive_domain'));
  assert.equal(result.classification, RISK_LEVELS.LOW);
});

test('URL Detector: Fabricated typosquatting URL triggers deceptive domain & suspicious patterns', () => {
  const result = analyzeUrl(SAMPLE_URLS[1].url);
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('deceptive_domain'));
  assert.ok(ids.includes('suspicious_domain_pattern'));
  assert.ok(ids.includes('insecure_http'));
  assert.equal(result.classification, RISK_LEVELS.HIGH);
});

test('URL Detector: IP address URL and redirect params are flagged', () => {
  const result = analyzeUrl(SAMPLE_URLS[2].url);
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('ip_address_url'));
  assert.ok(ids.includes('suspicious_url_structure'));
  assert.ok(ids.includes('insecure_http'));
  assert.equal(result.classification, RISK_LEVELS.HIGH);
});

test('URL Detector: URL shortener is flagged without marking safe', () => {
  const result = analyzeUrl(SAMPLE_URLS[3].url);
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('url_shortener'));
  assert.ok(result.riskScore > 0);
});

test('URL Detector: Excessive subdomains, punycode, and @ masking are flagged', () => {
  const result = analyzeUrl('https://sbi.co.in@secure.login.verify.xn--p1ai.top/auth');
  const ids = result.detectedIndicators.map((i) => i.id);
  assert.ok(ids.includes('suspicious_url_structure'));
  assert.ok(ids.includes('unusual_subdomains'));
  assert.ok(ids.includes('unusual_characters'));
});

test('URL Detector: Rejects invalid or unsafe URL schemes', () => {
  assert.throws(() => parseUrlSafely(''), /Please enter/);
  assert.throws(() => parseUrlSafely('javascript:alert(1)'), /Unsupported URL scheme/);
});
