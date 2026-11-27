import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessage } from '../src/detection/messageDetector.js';
import { analyzeUrl } from '../src/detection/urlDetector.js';
import {
  clearAllHistory,
  getDashboardMetrics,
  getMessageScans,
  getReports,
  getUrlScans,
  saveMessageScan,
  saveReport,
  saveUrlScan,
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

test('Storage & Dashboard Metrics: empty initial state returns zero counts', () => {
  installMockLocalStorage();
  const metrics = getDashboardMetrics();
  assert.equal(metrics.totalScans, 0);
  assert.equal(metrics.suspiciousCount, 0);
  assert.equal(metrics.highRiskCount, 0);
  assert.equal(metrics.totalReports, 0);
  assert.equal(metrics.recentScans.length, 0);
  assert.equal(metrics.recentReports.length, 0);
});

test('Storage & Dashboard Metrics: persists scans & reports and computes accurate metrics', () => {
  installMockLocalStorage();

  const msgHigh = analyzeMessage(SAMPLE_MESSAGES[0].text);
  const msgLow = analyzeMessage(SAMPLE_MESSAGES[2].text);
  const urlHigh = analyzeUrl(SAMPLE_URLS[1].url);
  const urlSuspicious = analyzeUrl(SAMPLE_URLS[3].url);

  saveMessageScan(msgHigh);
  saveMessageScan(msgLow);
  saveUrlScan(urlHigh);
  saveUrlScan(urlSuspicious);

  const report = saveReport({
    category: 'Suspicious Investment Message',
    targetIdentifier: '@vip_profit_desk',
    description: 'Promised 5x returns in 7 days via Telegram',
    additionalDetails: 'Contacted via Instagram ad',
  });

  assert.match(report.referenceId, /^SS-\d{8}-[A-Z0-9]{5}$/);
  assert.equal(getMessageScans().length, 2);
  assert.equal(getUrlScans().length, 2);
  assert.equal(getReports().length, 1);

  const metrics = getDashboardMetrics();
  assert.equal(metrics.totalScans, 4);
  assert.equal(metrics.messageScanCount, 2);
  assert.equal(metrics.urlScanCount, 2);
  assert.equal(metrics.highRiskCount, 2);
  assert.equal(metrics.suspiciousCount, urlSuspicious.classification === 'Suspicious' ? 1 : 0);
  assert.equal(metrics.totalReports, 1);
  assert.equal(metrics.recentScans.length, 4);
  assert.equal(metrics.recentReports.length, 1);
});

test('Storage: clearAllHistory removes all persisted scans and reports', () => {
  installMockLocalStorage();

  saveMessageScan(analyzeMessage(SAMPLE_MESSAGES[0].text));
  saveUrlScan(analyzeUrl(SAMPLE_URLS[1].url));
  saveReport({
    category: 'Suspicious Website URL',
    targetIdentifier: 'http://zer0dha-vip.xyz',
    description: 'Lookalike domain demanding registration fee',
  });

  clearAllHistory();

  const metrics = getDashboardMetrics();
  assert.equal(metrics.totalScans, 0);
  assert.equal(metrics.totalReports, 0);
  assert.equal(getMessageScans().length, 0);
  assert.equal(getUrlScans().length, 0);
  assert.equal(getReports().length, 0);
});
