import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTH_KEYS,
  authorizeRoute,
  DEMO_ADMIN_ACCOUNT,
  getSession,
  loginAdmin,
  loginUser,
  logout,
  parseRouteFromHash,
  registerUser,
  updateUserProfile,
} from '../src/utils/auth.js';
import {
  clearScanHistoryOnly,
  clearUserReportsOnly,
  getDashboardMetrics,
  getMessageScans,
  getReports,
  saveMessageScan,
  saveReport,
} from '../src/utils/storage.js';
import { analyzeMessage } from '../src/detection/messageDetector.js';
import { SAMPLE_MESSAGES } from '../src/data/sampleData.js';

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

test('User registration validates inputs, hashes password, and forces role=user', async () => {
  const store = installMockLocalStorage();

  await assert.rejects(
    () =>
      registerUser({
        name: 'A',
        email: 'bad-email',
        password: 'weak',
      }),
    /at least 2 characters/
  );

  // Attempting to pass role: 'admin' must be ignored — user is always 'user'
  const session = await registerUser({
    name: 'Priya Nair',
    email: 'priya@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
    role: 'admin',
  });

  assert.equal(session.role, 'user');
  assert.equal(session.name, 'Priya Nair');
  assert.equal(session.email, 'priya@example.com');

  const rawUsers = store.get(AUTH_KEYS.USERS);
  assert.ok(!rawUsers.includes('Password123'));

  // Disallow registering with reserved admin email
  await assert.rejects(
    () =>
      registerUser({
        name: 'Fake Admin',
        email: DEMO_ADMIN_ACCOUNT.email,
        password: 'Password123',
        confirmPassword: 'Password123',
      }),
    /reserved/
  );
});

test('User login, profile update, session persistence, and logout work cleanly', async () => {
  installMockLocalStorage();
  await registerUser({
    name: 'Rohan Mehta',
    email: 'rohan@example.com',
    password: 'UserPass99',
    confirmPassword: 'UserPass99',
  });
  logout();
  assert.equal(getSession(), null);

  await assert.rejects(
    () => loginUser({ email: 'rohan@example.com', password: 'WrongPassword1' }),
    /Invalid user email or password/
  );

  const loggedIn = await loginUser({ email: 'rohan@example.com', password: 'UserPass99' });
  assert.equal(loggedIn.role, 'user');
  assert.equal(getSession().email, 'rohan@example.com');

  const updated = updateUserProfile(loggedIn.userId, { name: 'Rohan K. Mehta' });
  assert.equal(updated.name, 'Rohan K. Mehta');
  assert.equal(getSession().name, 'Rohan K. Mehta');
});

test('Admin login rejects standard users and accepts authorized demo admin', async () => {
  installMockLocalStorage();
  await registerUser({
    name: 'Normal User',
    email: 'normal@example.com',
    password: 'UserPass99',
    confirmPassword: 'UserPass99',
  });
  logout();

  // Standard user cannot log in via Admin Login
  await assert.rejects(
    () => loginAdmin({ email: 'normal@example.com', password: 'UserPass99' }),
    /not authorized/
  );

  // Admin account cannot log in via User Login
  await assert.rejects(
    () => loginUser({ email: DEMO_ADMIN_ACCOUNT.email, password: 'Admin@2026!' }),
    /Invalid user email or password/
  );

  const adminSession = await loginAdmin({
    email: DEMO_ADMIN_ACCOUNT.email,
    password: 'Admin@2026!',
  });
  assert.equal(adminSession.role, 'admin');
  assert.equal(getSession().role, 'admin');
});

test('Role-based route guard blocks unauthorized URL access and prevents role tampering', async () => {
  const store = installMockLocalStorage();

  // Unauthenticated access redirects to appropriate login
  assert.deepEqual(authorizeRoute(null, 'dashboard'), {
    allowed: false,
    redirectTo: 'user-login',
    reason: 'Please log in to access your ScamShield workspace.',
  });
  assert.deepEqual(authorizeRoute(null, 'admin-reports'), {
    allowed: false,
    redirectTo: 'admin-login',
    reason: 'Administrator authentication is required to access that page.',
  });

  // User trying to access #/admin/dashboard is blocked and redirected
  const userSession = await registerUser({
    name: 'User One',
    email: 'user1@example.com',
    password: 'Password12',
    confirmPassword: 'Password12',
  });
  const adminCheck = authorizeRoute(userSession, 'admin-dashboard');
  assert.equal(adminCheck.allowed, false);
  assert.equal(adminCheck.redirectTo, 'dashboard');

  // Tampering session JSON in LocalStorage to role:'admin' is rejected by getSession()
  store.set(
    AUTH_KEYS.SESSION,
    JSON.stringify({ ...userSession, role: 'admin' })
  );
  assert.equal(getSession(), null);

  assert.equal(parseRouteFromHash('#/admin/reports'), 'admin-reports');
  assert.equal(parseRouteFromHash('#/scan-history'), 'report-history');
});

test('User-specific scan history and reports are strictly isolated between users', async () => {
  installMockLocalStorage();

  const userA = await registerUser({
    name: 'User A',
    email: 'a@example.com',
    password: 'Password12',
    confirmPassword: 'Password12',
  });
  saveMessageScan(analyzeMessage(SAMPLE_MESSAGES[0].text), userA.userId);
  saveReport(
    {
      category: 'Suspicious Investment Message',
      targetIdentifier: '@scam_a',
      description: 'Report created by User A',
    },
    userA.userId
  );

  const userB = await registerUser({
    name: 'User B',
    email: 'b@example.com',
    password: 'Password12',
    confirmPassword: 'Password12',
  });
  saveMessageScan(analyzeMessage(SAMPLE_MESSAGES[2].text), userB.userId);
  saveReport(
    {
      category: 'Suspicious Website URL',
      targetIdentifier: 'http://scam-b.xyz',
      description: 'Report created by User B',
    },
    userB.userId
  );

  assert.equal(getDashboardMetrics(userA.userId).totalScans, 1);
  assert.equal(getDashboardMetrics(userB.userId).totalScans, 1);
  assert.equal(getReports(userA.userId).length, 1);
  assert.equal(getReports(userA.userId)[0].targetIdentifier, '@scam_a');
  assert.equal(getReports(userB.userId)[0].targetIdentifier, 'http://scam-b.xyz');

  // Clearing User A's scans & reports does not affect User B
  clearScanHistoryOnly(userA.userId);
  clearUserReportsOnly(userA.userId);
  assert.equal(getMessageScans(userA.userId).length, 0);
  assert.equal(getReports(userA.userId).length, 0);
  assert.equal(getMessageScans(userB.userId).length, 1);
  assert.equal(getReports(userB.userId).length, 1);

  // Admin view (no userId filter) still sees User B's records
  assert.equal(getReports().length, 1);
});
