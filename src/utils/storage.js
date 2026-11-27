import {
  FEEDBACK_STATUSES,
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  SCAM_AWARENESS_TOPICS,
} from '../data/sampleData.js';

/**
 * LocalStorage persistence layer for ScamShield (User & Demo Admin).
 * Preserves existing v1 keys and gracefully upgrades legacy records without
 * overwriting user data. Modularized so a backend API can replace it later.
 */

export const STORAGE_KEYS = {
  MESSAGE_SCANS: 'scamshield_message_scans_v1',
  URL_SCANS: 'scamshield_url_scans_v1',
  REPORTS: 'scamshield_scam_reports_v1',
  FEEDBACK: 'scamshield_feedback_v1',
  RULE_CONFIG: 'scamshield_rule_config_v1',
  AWARENESS_ARTICLES: 'scamshield_awareness_articles_v1',
  ROLE_MODE: 'scamshield_role_mode_v1',
};

const MAX_ITEMS_PER_COLLECTION = 150;

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readCollection(key) {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCollection(key, items) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(items.slice(0, MAX_ITEMS_PER_COLLECTION)));
  } catch {
    // Ignore storage quota errors safely in MVP
  }
}

function readObject(key, fallback = null) {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeObject(key, value) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Unknown date';
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return isoString;
  }
}

/* ---------------- Role Mode (Demo Only) ---------------- */

export function getRoleMode() {
  const storage = getStorage();
  if (!storage) return 'user';
  const val = storage.getItem(STORAGE_KEYS.ROLE_MODE);
  return val === 'admin' ? 'admin' : 'user';
}

export function setRoleMode(role) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(STORAGE_KEYS.ROLE_MODE, role === 'admin' ? 'admin' : 'user');
}

/* ---------------- Scans ---------------- */

export function getMessageScans(userId = null) {
  const items = readCollection(STORAGE_KEYS.MESSAGE_SCANS);
  if (!userId) return items;
  return items.filter((item) => item.userId === userId);
}

export function saveMessageScan(scanResult, userId = null) {
  const existing = readCollection(STORAGE_KEYS.MESSAGE_SCANS);
  const record = userId ? { ...scanResult, userId } : scanResult;
  const updated = [record, ...existing];
  writeCollection(STORAGE_KEYS.MESSAGE_SCANS, updated);
  return userId ? updated.filter((item) => item.userId === userId) : updated;
}

export function getUrlScans(userId = null) {
  const items = readCollection(STORAGE_KEYS.URL_SCANS);
  if (!userId) return items;
  return items.filter((item) => item.userId === userId);
}

export function saveUrlScan(scanResult, userId = null) {
  const existing = readCollection(STORAGE_KEYS.URL_SCANS);
  const record = userId ? { ...scanResult, userId } : scanResult;
  const updated = [record, ...existing];
  writeCollection(STORAGE_KEYS.URL_SCANS, updated);
  return userId ? updated.filter((item) => item.userId === userId) : updated;
}

export function clearScanHistoryOnly(userId = null) {
  const storage = getStorage();
  if (!storage) return;
  if (!userId) {
    storage.removeItem(STORAGE_KEYS.MESSAGE_SCANS);
    storage.removeItem(STORAGE_KEYS.URL_SCANS);
    return;
  }
  const remainingMessages = readCollection(STORAGE_KEYS.MESSAGE_SCANS).filter(
    (item) => item.userId !== userId
  );
  const remainingUrls = readCollection(STORAGE_KEYS.URL_SCANS).filter(
    (item) => item.userId !== userId
  );
  writeCollection(STORAGE_KEYS.MESSAGE_SCANS, remainingMessages);
  writeCollection(STORAGE_KEYS.URL_SCANS, remainingUrls);
}

/* ---------------- Reports ---------------- */

function normalizeReportRecord(report) {
  if (!report || typeof report !== 'object') return null;
  const status = REPORT_STATUSES.includes(report.status) ? report.status : 'Pending';
  return {
    ...report,
    status,
    internalNotes: typeof report.internalNotes === 'string' ? report.internalNotes : '',
    noteHistory: Array.isArray(report.noteHistory) ? report.noteHistory : [],
    updatedAt: report.updatedAt || report.submittedAt || new Date().toISOString(),
    statusLabel: report.statusLabel || 'User-Submitted Allegation (Local Record)',
  };
}

export function getReports(userId = null) {
  const list = readCollection(STORAGE_KEYS.REPORTS)
    .map(normalizeReportRecord)
    .filter(Boolean);
  if (!userId) return list;
  return list.filter((item) => item.userId === userId);
}

export function generateReportReference() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SS-${y}${m}${d}-${rand}`;
}

export function saveReport(reportInput, userId = null) {
  const now = new Date().toISOString();
  const effectiveUserId = userId || reportInput.userId || null;
  const report = {
    id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    referenceId: generateReportReference(),
    userId: effectiveUserId,
    submittedByName: reportInput.submittedByName || null,
    category: reportInput.category,
    targetIdentifier: reportInput.targetIdentifier.trim(),
    description: reportInput.description.trim(),
    additionalDetails: (reportInput.additionalDetails || '').trim(),
    status: 'Pending',
    internalNotes: '',
    noteHistory: [],
    statusLabel: 'User-Submitted Allegation (Local Record)',
    submittedAt: now,
    updatedAt: now,
  };

  const existing = getReports();
  const updated = [report, ...existing];
  writeCollection(STORAGE_KEYS.REPORTS, updated);
  return report;
}

export function updateReportStatus(reportId, nextStatus, internalNoteText = '') {
  if (!REPORT_STATUSES.includes(nextStatus)) {
    throw new Error(`Invalid report status: ${nextStatus}`);
  }
  const reports = getReports();
  const now = new Date().toISOString();
  let updatedReport = null;

  const updatedList = reports.map((rep) => {
    if (rep.id !== reportId) return rep;
    const trimmedNote = (internalNoteText || '').trim();
    const noteHistory = [...(rep.noteHistory || [])];
    if (trimmedNote) {
      noteHistory.unshift({
        id: `note_${Date.now()}`,
        text: trimmedNote,
        statusAtTime: nextStatus,
        createdAt: now,
      });
    }
    updatedReport = {
      ...rep,
      status: nextStatus,
      internalNotes: trimmedNote || rep.internalNotes || '',
      noteHistory,
      updatedAt: now,
    };
    return updatedReport;
  });

  writeCollection(STORAGE_KEYS.REPORTS, updatedList);
  return updatedReport;
}

export function clearUserReportsOnly(userId = null) {
  const storage = getStorage();
  if (!storage) return;
  if (!userId) {
    storage.removeItem(STORAGE_KEYS.REPORTS);
    return;
  }
  const remaining = getReports().filter((rep) => rep.userId !== userId);
  writeCollection(STORAGE_KEYS.REPORTS, remaining);
}

export function clearAllHistory(userId = null) {
  if (!userId) {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(STORAGE_KEYS.MESSAGE_SCANS);
    storage.removeItem(STORAGE_KEYS.URL_SCANS);
    storage.removeItem(STORAGE_KEYS.REPORTS);
    return;
  }
  clearScanHistoryOnly(userId);
  clearUserReportsOnly(userId);
}

export function clearHistoryByScope(scope) {
  if (scope === 'messages') {
    const storage = getStorage();
    if (storage) storage.removeItem(STORAGE_KEYS.MESSAGE_SCANS);
  } else if (scope === 'urls') {
    const storage = getStorage();
    if (storage) storage.removeItem(STORAGE_KEYS.URL_SCANS);
  } else if (scope === 'scans') {
    clearScanHistoryOnly();
  } else if (scope === 'reports') {
    clearUserReportsOnly();
  } else {
    clearAllHistory();
  }
}

/* ---------------- False-Positive Feedback ---------------- */

export function getFeedbackList(userId = null) {
  const items = readCollection(STORAGE_KEYS.FEEDBACK);
  if (!userId) return items;
  return items.filter((item) => item.userId === userId);
}

export function saveFeedback(feedbackInput, userId = null) {
  const now = new Date().toISOString();
  const entry = {
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: userId || feedbackInput.userId || null,
    scanId: feedbackInput.scanId,
    scanType: feedbackInput.scanType,
    scanPreview: (feedbackInput.scanPreview || '').slice(0, 180),
    riskScore: feedbackInput.riskScore,
    classification: feedbackInput.classification,
    category: feedbackInput.category,
    explanation: feedbackInput.explanation.trim(),
    status: 'New',
    adminNote: '',
    submittedAt: now,
    updatedAt: now,
  };

  const existing = getFeedbackList();
  const updated = [entry, ...existing];
  writeCollection(STORAGE_KEYS.FEEDBACK, updated);
  return entry;
}

export function updateFeedbackStatus(feedbackId, nextStatus, adminNote = '') {
  if (!FEEDBACK_STATUSES.includes(nextStatus)) {
    throw new Error(`Invalid feedback status: ${nextStatus}`);
  }
  const list = getFeedbackList();
  const now = new Date().toISOString();
  let updatedItem = null;

  const updated = list.map((item) => {
    if (item.id !== feedbackId) return item;
    updatedItem = {
      ...item,
      status: nextStatus,
      adminNote: typeof adminNote === 'string' && adminNote.trim() ? adminNote.trim() : item.adminNote,
      updatedAt: now,
    };
    return updatedItem;
  });

  writeCollection(STORAGE_KEYS.FEEDBACK, updated);
  return updatedItem;
}

/* ---------------- Detection Rule Configuration ---------------- */

export function getRuleConfig() {
  const stored = readObject(STORAGE_KEYS.RULE_CONFIG, null);
  if (!stored) {
    return { messageRules: {}, urlRules: {}, updatedAt: null };
  }
  return {
    messageRules:
      stored.messageRules && typeof stored.messageRules === 'object' ? stored.messageRules : {},
    urlRules: stored.urlRules && typeof stored.urlRules === 'object' ? stored.urlRules : {},
    updatedAt: stored.updatedAt || null,
  };
}

export function saveRuleConfig(config) {
  const next = {
    messageRules: config.messageRules || {},
    urlRules: config.urlRules || {},
    updatedAt: new Date().toISOString(),
  };
  writeObject(STORAGE_KEYS.RULE_CONFIG, next);
  return next;
}

export function resetRuleConfig() {
  const storage = getStorage();
  if (storage) {
    storage.removeItem(STORAGE_KEYS.RULE_CONFIG);
  }
  return { messageRules: {}, urlRules: {}, updatedAt: null };
}

/* ---------------- Awareness Content Management ---------------- */

function getDefaultArticles() {
  const now = new Date().toISOString();
  return SCAM_AWARENESS_TOPICS.map((topic) => ({
    ...topic,
    category: topic.category || 'Investment Fraud',
    published: topic.published !== false,
    updatedAt: now,
  }));
}

export function getAwarenessArticles({ publishedOnly = false } = {}) {
  const storage = getStorage();
  let articles;

  if (!storage) {
    articles = getDefaultArticles();
  } else {
    const raw = storage.getItem(STORAGE_KEYS.AWARENESS_ARTICLES);
    if (raw === null) {
      articles = getDefaultArticles();
      writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, articles);
    } else {
      try {
        const parsed = JSON.parse(raw);
        articles = Array.isArray(parsed) ? parsed : getDefaultArticles();
      } catch {
        articles = getDefaultArticles();
      }
    }
  }

  if (publishedOnly) {
    return articles.filter((a) => a.published !== false);
  }
  return articles;
}

export function saveAwarenessArticle(articleInput) {
  const articles = getAwarenessArticles();
  const now = new Date().toISOString();

  if (articleInput.id) {
    const exists = articles.some((a) => a.id === articleInput.id);
    if (exists) {
      const updated = articles.map((a) =>
        a.id === articleInput.id
          ? {
              ...a,
              ...articleInput,
              updatedAt: now,
            }
          : a
      );
      writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, updated);
      return updated;
    }
  }

  const created = {
    id: `art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: articleInput.title.trim(),
    category: articleInput.category || 'Investment Fraud',
    badge: (articleInput.badge || 'Awareness Guide').trim(),
    published: articleInput.published !== false,
    whatItIs: articleInput.whatItIs.trim(),
    howItWorks: articleInput.howItWorks.trim(),
    warningSigns: Array.isArray(articleInput.warningSigns) ? articleInput.warningSigns : [],
    protection: Array.isArray(articleInput.protection) ? articleInput.protection : [],
    updatedAt: now,
  };

  const updated = [created, ...articles];
  writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, updated);
  return updated;
}

export function togglePublishArticle(articleId) {
  const articles = getAwarenessArticles();
  const now = new Date().toISOString();
  const updated = articles.map((a) =>
    a.id === articleId ? { ...a, published: a.published === false, updatedAt: now } : a
  );
  writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, updated);
  return updated;
}

export function deleteAwarenessArticle(articleId) {
  const articles = getAwarenessArticles();
  const updated = articles.filter((a) => a.id !== articleId);
  writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, updated);
  return updated;
}

export function resetAwarenessArticles() {
  const defaults = getDefaultArticles();
  writeCollection(STORAGE_KEYS.AWARENESS_ARTICLES, defaults);
  return defaults;
}

/* ---------------- Metrics & Pattern Aggregation ---------------- */

export function getDashboardMetrics(userId = null) {
  const messageScans = getMessageScans(userId);
  const urlScans = getUrlScans(userId);
  const reports = getReports(userId);

  const allScans = [...messageScans, ...urlScans].sort(
    (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
  );

  const suspiciousCount = allScans.filter((s) => s.classification === 'Suspicious').length;
  const highRiskCount = allScans.filter((s) => s.classification === 'High Risk').length;

  return {
    totalScans: allScans.length,
    messageScanCount: messageScans.length,
    urlScanCount: urlScans.length,
    suspiciousCount,
    highRiskCount,
    totalReports: reports.length,
    recentScans: allScans.slice(0, 5),
    recentReports: reports.slice(0, 5),
  };
}

export function getAdminMetrics() {
  const messageScans = getMessageScans();
  const urlScans = getUrlScans();
  const reports = getReports();
  const feedback = getFeedbackList();

  const allScans = [...messageScans, ...urlScans].sort(
    (a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
  );

  const highRiskCount = allScans.filter((s) => s.classification === 'High Risk').length;
  const suspiciousCount = allScans.filter((s) => s.classification === 'Suspicious').length;

  const statusCounts = {
    Pending: 0,
    'Under Review': 0,
    Resolved: 0,
    Rejected: 0,
  };
  for (const r of reports) {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
  }

  const categoryCounts = {};
  for (const cat of REPORT_CATEGORIES) {
    categoryCounts[cat] = 0;
  }
  for (const r of reports) {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  }

  const sortedCategories = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // Aggregate real scanning activity by calendar day (up to last 7 active days)
  const dailyMap = new Map();
  for (const scan of allScans) {
    const dt = new Date(scan.analyzedAt);
    if (Number.isNaN(dt.getTime())) continue;
    const key = dt.toISOString().slice(0, 10);
    const label = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    if (!dailyMap.has(key)) {
      dailyMap.set(key, { dateKey: key, label, messageScans: 0, urlScans: 0, total: 0 });
    }
    const bucket = dailyMap.get(key);
    if (scan.type === 'message') bucket.messageScans += 1;
    else bucket.urlScans += 1;
    bucket.total += 1;
  }

  const scanningActivity = Array.from(dailyMap.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(-7);

  return {
    totalScans: allScans.length,
    messageScanCount: messageScans.length,
    urlScanCount: urlScans.length,
    highRiskCount,
    suspiciousCount,
    totalReports: reports.length,
    pendingCount: statusCounts.Pending,
    underReviewCount: statusCounts['Under Review'],
    resolvedCount: statusCounts.Resolved,
    rejectedCount: statusCounts.Rejected,
    feedbackCount: feedback.length,
    openFeedbackCount: feedback.filter((f) => f.status === 'New').length,
    reportsByCategory: sortedCategories,
    statusDistribution: REPORT_STATUSES.map((status) => ({
      status,
      count: statusCounts[status] || 0,
    })),
    scanningActivity,
    recentReports: reports.slice(0, 5),
  };
}

export function getSuspiciousPatterns() {
  const messageScans = getMessageScans();
  const urlScans = getUrlScans();
  const reports = getReports();

  // 1. Repeated suspicious URLs (from URL scans with score >= 25 + URL reports)
  const urlCounts = new Map();
  for (const scan of urlScans) {
    if (scan.riskScore >= 25 && scan.hostname) {
      const key = scan.hostname.toLowerCase();
      const prev = urlCounts.get(key) || { identifier: key, count: 0, source: 'URL Heuristic Scans', maxScore: 0 };
      prev.count += 1;
      prev.maxScore = Math.max(prev.maxScore, scan.riskScore);
      urlCounts.set(key, prev);
    }
  }
  for (const rep of reports) {
    if (rep.category === 'Suspicious Website URL' && rep.targetIdentifier) {
      const key = rep.targetIdentifier.trim().toLowerCase();
      const prev = urlCounts.get(key) || { identifier: rep.targetIdentifier.trim(), count: 0, source: 'User Allegation', maxScore: null };
      prev.count += 1;
      urlCounts.set(key, prev);
    }
  }

  // 2. Frequently reported accounts / apps
  const accountCounts = new Map();
  for (const rep of reports) {
    if (
      ['Suspicious Social Media Account', 'Fake Investment Application', 'Suspicious Investment Message'].includes(
        rep.category
      ) &&
      rep.targetIdentifier
    ) {
      const key = rep.targetIdentifier.trim().toLowerCase();
      const prev = accountCounts.get(key) || {
        identifier: rep.targetIdentifier.trim(),
        category: rep.category,
        count: 0,
      };
      prev.count += 1;
      accountCounts.set(key, prev);
    }
  }

  // 3. Common scam indicators / phrases from message scans
  const phraseCounts = new Map();
  for (const scan of messageScans) {
    for (const phrase of scan.detectedPhrases || []) {
      const key = phrase.toLowerCase();
      const prev = phraseCounts.get(key) || { phrase, count: 0 };
      prev.count += 1;
      phraseCounts.set(key, prev);
    }
  }

  // 4. Reported categories summary
  const categoryMap = new Map();
  for (const rep of reports) {
    categoryMap.set(rep.category, (categoryMap.get(rep.category) || 0) + 1);
  }

  return {
    repeatedUrls: Array.from(urlCounts.values()).sort((a, b) => b.count - a.count).slice(0, 8),
    reportedAccounts: Array.from(accountCounts.values()).sort((a, b) => b.count - a.count).slice(0, 8),
    commonPhrases: Array.from(phraseCounts.values()).sort((a, b) => b.count - a.count).slice(0, 10),
    reportedCategories: Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
  };
}

/* ---------------- Sanitized CSV Export ---------------- */

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateReportsCsv(reports) {
  const headers = [
    'Reference ID',
    'Category',
    'Status',
    'Suspicious Account / URL / App',
    'Description',
    'Additional Context',
    'Submitted Date (ISO)',
    'Last Updated (ISO)',
    'Internal Review Notes',
    'Record Classification',
  ];

  const rows = (reports || []).map((rep) => [
    rep.referenceId || rep.id,
    rep.category,
    rep.status || 'Pending',
    rep.targetIdentifier,
    rep.description,
    rep.additionalDetails || '',
    rep.submittedAt || '',
    rep.updatedAt || rep.submittedAt || '',
    rep.internalNotes || '',
    'User-Submitted Allegation (Unverified)',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}
