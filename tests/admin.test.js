import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessage, getMessageRulesWithConfig } from '../src/detection/messageDetector.js';
import { analyzeUrl, getUrlRulesWithConfig } from '../src/detection/urlDetector.js';
import {
  clearScanHistoryOnly,
  clearUserReportsOnly,
  deleteAwarenessArticle,
  generateReportsCsv,
  getAdminMetrics,
  getAwarenessArticles,
  getFeedbackList,
  getReports,
  getSuspiciousPatterns,
  resetRuleConfig,
  saveAwarenessArticle,
  saveFeedback,
  saveMessageScan,
  saveReport,
  saveRuleConfig,
  saveUrlScan,
  STORAGE_KEYS,
  togglePublishArticle,
  updateFeedbackStatus,
  updateReportStatus,
} from '../src/utils/storage.js';
import { SAMPLE_MESSAGES, SAMPLE_URLS } from '../src/data/sampleData.js';

function installMockLocalStorage() {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem(key) {
        return store.has(key) ? store.get(key) : null;
      },
      setItem(key, value) {
        store.set(key, String(value));
      },
      removeItem(key) {
        store.delete(key);
      },
      clear() {
        store.clear();
      },
    },
  };
  return store;
}

test('Legacy report records are gracefully normalized without overwriting data', () => {
  const store = installMockLocalStorage();
  const legacyReport = {
    id: 'rep_legacy_1',
    referenceId: 'SS-20261120-ABC12',
    category: 'Suspicious Website URL',
    targetIdentifier: 'http://legacy-scam.xyz',
    description: 'Old report saved before admin status fields existed',
    submittedAt: '2026-11-20T10:00:00.000Z',
  };
  store.set(STORAGE_KEYS.REPORTS, JSON.stringify([legacyReport]));

  const reports = getReports();
  assert.equal(reports.length, 1);
  assert.equal(reports[0].status, 'Pending');
  assert.equal(reports[0].referenceId, 'SS-20261120-ABC12');
  assert.equal(reports[0].internalNotes, '');
});

test('Report status updates and internal notes synchronize across User and Admin views', () => {
  installMockLocalStorage();
  const created = saveReport({
    category: 'Suspicious Social Media Account',
    targetIdentifier: '@fake_vip_mentor',
    description: 'Promised 10x crypto returns in 24 hours',
  });
  assert.equal(created.status, 'Pending');

  const reviewed = updateReportStatus(created.id, 'Under Review', 'Checking reported handle');
  assert.equal(reviewed.status, 'Under Review');
  assert.equal(reviewed.internalNotes, 'Checking reported handle');

  const resolved = updateReportStatus(created.id, 'Resolved', 'Confirmed fraudulent pattern');
  assert.equal(resolved.status, 'Resolved');
  assert.equal(resolved.noteHistory.length, 2);

  const adminMetrics = getAdminMetrics();
  assert.equal(adminMetrics.totalReports, 1);
  assert.equal(adminMetrics.resolvedCount, 1);
  assert.equal(adminMetrics.pendingCount, 0);
});

test('Detection rule configuration dynamically affects analyzeMessage and analyzeUrl', () => {
  installMockLocalStorage();

  // Disable guaranteed_returns and reduce telegram weight
  saveRuleConfig({
    messageRules: {
      guaranteed_returns: { enabled: false, weight: 25 },
      telegram_group_invite: { enabled: true, weight: 40 },
    },
    urlRules: {
      url_shortener: { enabled: false, weight: 20 },
    },
  });

  const msgRules = getMessageRulesWithConfig();
  const grRule = msgRules.find((r) => r.id === 'guaranteed_returns');
  assert.equal(grRule.enabled, false);

  const msgResult = analyzeMessage(SAMPLE_MESSAGES[0].text);
  const msgIds = msgResult.detectedIndicators.map((i) => i.id);
  assert.ok(!msgIds.includes('guaranteed_returns'));
  const tgIndicator = msgResult.detectedIndicators.find((i) => i.id === 'telegram_group_invite');
  assert.equal(tgIndicator.weight, 40);

  const urlRules = getUrlRulesWithConfig();
  assert.equal(urlRules.find((r) => r.id === 'url_shortener').enabled, false);
  const shortUrlRes = analyzeUrl('https://bit.ly/abc123');
  assert.equal(shortUrlRes.detectedIndicators.length, 0);
  assert.equal(shortUrlRes.riskScore, 0);

  const sampleShortUrlRes = analyzeUrl(SAMPLE_URLS[3].url);
  assert.ok(!sampleShortUrlRes.detectedIndicators.some((i) => i.id === 'url_shortener'));

  resetRuleConfig();
  const restoredRes = analyzeMessage(SAMPLE_MESSAGES[0].text);
  assert.ok(restoredRes.detectedIndicators.some((i) => i.id === 'guaranteed_returns'));
});

test('Awareness content management supports add, edit, publish/unpublish, and delete', () => {
  installMockLocalStorage();
  const initial = getAwarenessArticles({ publishedOnly: true });
  assert.equal(initial.length, 9);

  saveAwarenessArticle({
    title: 'Fake IPO Allotment Scams',
    category: 'Investment Fraud',
    badge: 'New Alert',
    whatItIs: 'Fraudsters offering guaranteed discounted IPO shares.',
    howItWorks: 'Collects UPI transfers to personal accounts claiming institutional quota.',
    warningSigns: ['Guaranteed IPO allotment'],
    protection: ['Apply only via official ASBA/UPI broker flows'],
    published: true,
  });

  const afterAdd = getAwarenessArticles({ publishedOnly: true });
  assert.equal(afterAdd.length, 10);
  const createdId = afterAdd[0].id;

  togglePublishArticle(createdId);
  assert.equal(getAwarenessArticles({ publishedOnly: true }).length, 9);
  assert.equal(getAwarenessArticles({ publishedOnly: false }).length, 10);

  deleteAwarenessArticle(createdId);
  assert.equal(getAwarenessArticles({ publishedOnly: false }).length, 9);
});

test('False-positive feedback lifecycle and suspicious pattern aggregation work with real data', () => {
  installMockLocalStorage();

  const msgScan = analyzeMessage(SAMPLE_MESSAGES[0].text);
  const urlScan = analyzeUrl(SAMPLE_URLS[1].url);
  saveMessageScan(msgScan);
  saveUrlScan(urlScan);

  saveReport({
    category: 'Suspicious Website URL',
    targetIdentifier: 'zer0dha-vip-returns.xyz',
    description: 'Fake broker clone',
  });

  const fb = saveFeedback({
    scanId: msgScan.id,
    scanType: 'message',
    scanPreview: msgScan.fullInput,
    riskScore: msgScan.riskScore,
    classification: msgScan.classification,
    category: 'Context / Negation Misunderstood',
    explanation: 'Testing feedback workflow from user panel',
  });
  assert.equal(fb.status, 'New');

  updateFeedbackStatus(fb.id, 'Reviewed', 'Verified rule triggered accurately');
  const storedFb = getFeedbackList();
  assert.equal(storedFb[0].status, 'Reviewed');
  assert.equal(storedFb[0].adminNote, 'Verified rule triggered accurately');

  const patterns = getSuspiciousPatterns();
  assert.ok(patterns.repeatedUrls.length >= 1);
  assert.ok(patterns.commonPhrases.length >= 1);
  assert.equal(patterns.reportedCategories[0].category, 'Suspicious Website URL');
});

test('CSV export formats and escapes fields safely without sensitive credentials', () => {
  installMockLocalStorage();
  const rep = saveReport({
    category: 'Suspicious Investment Message',
    targetIdentifier: 'Scammer, "VIP" Desk',
    description: 'Line 1\nLine 2 with "quotes"',
  });

  const csv = generateReportsCsv([rep]);
  assert.ok(csv.includes('Reference ID,Category,Status'));
  assert.ok(csv.includes('"Scammer, ""VIP"" Desk"'));
  assert.ok(csv.includes('"Line 1 Line 2 with ""quotes"""'));
  assert.ok(!csv.toLowerCase().includes('password'));
});

test('Scoped clear helpers separate scan history from user reports', () => {
  installMockLocalStorage();
  saveMessageScan(analyzeMessage(SAMPLE_MESSAGES[0].text));
  saveReport({
    category: 'Fake Investment Application',
    targetIdentifier: 'FakeTradePro.apk',
    description: 'App demanding advance withdrawal tax',
  });

  clearScanHistoryOnly();
  assert.equal(getAdminMetrics().totalScans, 0);
  assert.equal(getAdminMetrics().totalReports, 1);

  clearUserReportsOnly();
  assert.equal(getAdminMetrics().totalReports, 0);
});
