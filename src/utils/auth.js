/**
 * Client-side authentication, session persistence, and role-based route guard
 * for the ScamShield LocalStorage MVP.
 *
 * SECURITY NOTICE:
 * Client-side auth and LocalStorage sessions are for demonstration and local
 * workflow separation only. Production authentication and role enforcement
 * require a secure backend, server-side password hashing (e.g., Argon2/bcrypt),
 * HTTP-only session tokens, and server-side RBAC.
 */

export const AUTH_KEYS = {
  USERS: 'scamshield_users_v1',
  SESSION: 'scamshield_session_v1',
};

export const DEMO_ADMIN_ACCOUNT = {
  id: 'admin_default_1',
  name: 'ScamShield Security Admin',
  email: 'admin@scamshield.local',
  role: 'admin',
};

// Demo credential used strictly for seeding the local demonstration admin account.
const DEMO_ADMIN_SEED_PASS = 'Admin@2026!';

export const PUBLIC_ROUTES = ['welcome', 'user-login', 'user-register', 'admin-login'];

export const USER_ROUTES = [
  'dashboard',
  'message-scanner',
  'url-scanner',
  'report-scam',
  'my-reports',
  'report-history',
  'safety-centre',
  'privacy-settings',
  'profile',
];

export const ADMIN_ROUTES = [
  'admin-dashboard',
  'admin-reports',
  'admin-patterns',
  'admin-detection',
  'admin-awareness',
  'admin-feedback',
];

export const ROUTE_TO_HASH = {
  welcome: '#/welcome',
  'user-login': '#/login',
  'user-register': '#/register',
  'admin-login': '#/admin-login',
  dashboard: '#/dashboard',
  'message-scanner': '#/message-scanner',
  'url-scanner': '#/url-scanner',
  'report-scam': '#/report-scam',
  'my-reports': '#/my-reports',
  'report-history': '#/scan-history',
  'safety-centre': '#/safety-centre',
  'privacy-settings': '#/privacy-settings',
  profile: '#/profile',
  'admin-dashboard': '#/admin/dashboard',
  'admin-reports': '#/admin/reports',
  'admin-patterns': '#/admin/patterns',
  'admin-detection': '#/admin/detection',
  'admin-awareness': '#/admin/awareness',
  'admin-feedback': '#/admin/feedback',
};

const HASH_TO_ROUTE = Object.fromEntries(
  Object.entries(ROUTE_TO_HASH).map(([route, hash]) => [hash, route])
);

export function parseRouteFromHash(hashString) {
  const clean = (hashString || '').trim().toLowerCase().replace(/\/+$/, '');
  if (!clean || clean === '#' || clean === '#/') {
    return 'welcome';
  }
  return HASH_TO_ROUTE[clean] || null;
}

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

async function sha256Hex(input) {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for restricted non-WebCrypto environments
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function generateSalt() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const arr = new Uint8Array(12);
    globalThis.crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function readUsers() {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(AUTH_KEYS.USERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

async function ensureDemoAdminSeeded() {
  const users = readUsers();
  const hasAdmin = users.some(
    (u) => u.email?.toLowerCase() === DEMO_ADMIN_ACCOUNT.email && u.role === 'admin'
  );
  if (hasAdmin) return users;

  const salt = 'scamshield_demo_admin_salt';
  const passwordHash = await sha256Hex(`${salt}:${DEMO_ADMIN_SEED_PASS}`);
  const adminRecord = {
    id: DEMO_ADMIN_ACCOUNT.id,
    name: DEMO_ADMIN_ACCOUNT.name,
    email: DEMO_ADMIN_ACCOUNT.email,
    role: 'admin',
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  const next = [adminRecord, ...users];
  writeUsers(next);
  return next;
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((email || '').trim());
}

export function validatePassword(password) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

function createSessionObject(userRecord) {
  // Never store password hashes or salts inside session state
  return {
    userId: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    role: userRecord.role === 'admin' ? 'admin' : 'user',
    loginAt: new Date().toISOString(),
  };
}

function saveSession(session) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
}

export function getSession() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(AUTH_KEYS.SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.userId || !['user', 'admin'].includes(parsed.role)) {
      return null;
    }
    // Verify session role against stored account record to prevent casual session-role tampering
    const users = readUsers();
    const matchedUser = users.find((u) => u.id === parsed.userId);
    if (!matchedUser || matchedUser.role !== parsed.role) {
      storage.removeItem(AUTH_KEYS.SESSION);
      return null;
    }
    return {
      userId: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      loginAt: parsed.loginAt,
    };
  } catch {
    return null;
  }
}

export function logout() {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem(AUTH_KEYS.SESSION);
}

/**
 * Register a standard user account. Public admin registration is disallowed:
 * role is always forced to 'user' regardless of caller payload.
 */
export async function registerUser({ name, email, password, confirmPassword }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!validateEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const passErr = validatePassword(password);
  if (passErr) {
    throw new Error(passErr);
  }
  if (typeof confirmPassword === 'string' && password !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }
  if (cleanEmail === DEMO_ADMIN_ACCOUNT.email) {
    throw new Error('This email address is reserved and cannot be used for user registration.');
  }

  const users = await ensureDemoAdminSeeded();
  if (users.some((u) => u.email?.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists. Please log in instead.');
  }

  const salt = generateSalt();
  const passwordHash = await sha256Hex(`${salt}:${password}`);
  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    role: 'user',
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeUsers([newUser, ...users]);
  const session = createSessionObject(newUser);
  saveSession(session);
  return session;
}

export async function loginUser({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!validateEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  const users = await ensureDemoAdminSeeded();
  const user = users.find((u) => u.email?.toLowerCase() === cleanEmail);
  if (!user || user.role !== 'user') {
    throw new Error('Invalid user email or password.');
  }

  const candidateHash = await sha256Hex(`${user.salt}:${password}`);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Invalid user email or password.');
  }

  const session = createSessionObject(user);
  saveSession(session);
  return session;
}

export async function loginAdmin({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!validateEmail(cleanEmail)) {
    throw new Error('Please enter a valid administrator email address.');
  }
  if (!password) {
    throw new Error('Please enter the administrator password.');
  }

  const users = await ensureDemoAdminSeeded();
  const admin = users.find(
    (u) => u.email?.toLowerCase() === cleanEmail && u.role === 'admin'
  );
  if (!admin) {
    throw new Error('Access denied. Account is not authorized for administrator access.');
  }

  const candidateHash = await sha256Hex(`${admin.salt}:${password}`);
  if (candidateHash !== admin.passwordHash) {
    throw new Error('Invalid administrator credentials.');
  }

  const session = createSessionObject(admin);
  saveSession(session);
  return session;
}

export function getUserRecord(userId) {
  if (!userId) return null;
  const users = readUsers();
  const found = users.find((u) => u.id === userId);
  if (!found) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role,
    createdAt: found.createdAt,
  };
}

export function updateUserProfile(userId, { name }) {
  const cleanName = (name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Name must be at least 2 characters.');
  }
  const users = readUsers();
  let updatedRecord = null;
  const nextUsers = users.map((u) => {
    if (u.id !== userId) return u;
    updatedRecord = { ...u, name: cleanName };
    return updatedRecord;
  });

  if (!updatedRecord) {
    throw new Error('User account not found.');
  }

  writeUsers(nextUsers);
  const currentSession = getSession();
  if (currentSession && currentSession.userId === userId) {
    const nextSession = { ...currentSession, name: cleanName };
    saveSession(nextSession);
    return nextSession;
  }
  return createSessionObject(updatedRecord);
}

/**
 * Evaluate whether the current session is authorized for a requested route.
 */
export function authorizeRoute(session, requestedRoute) {
  const route = requestedRoute || 'welcome';

  if (PUBLIC_ROUTES.includes(route)) {
    if (session) {
      if (session.role === 'admin' && route !== 'welcome') {
        return { allowed: false, redirectTo: 'admin-dashboard' };
      }
      if (session.role === 'user' && route !== 'welcome') {
        return { allowed: false, redirectTo: 'dashboard' };
      }
    }
    return { allowed: true };
  }

  if (ADMIN_ROUTES.includes(route)) {
    if (!session) {
      return {
        allowed: false,
        redirectTo: 'admin-login',
        reason: 'Administrator authentication is required to access that page.',
      };
    }
    if (session.role !== 'admin') {
      return {
        allowed: false,
        redirectTo: 'dashboard',
        reason: 'Access denied: Standard user accounts cannot access Admin pages.',
      };
    }
    return { allowed: true };
  }

  if (USER_ROUTES.includes(route)) {
    if (!session) {
      return {
        allowed: false,
        redirectTo: 'user-login',
        reason: 'Please log in to access your ScamShield workspace.',
      };
    }
    if (session.role !== 'user') {
      return {
        allowed: false,
        redirectTo: 'admin-dashboard',
        reason: 'Admin sessions use the Admin Console.',
      };
    }
    return { allowed: true };
  }

  return {
    allowed: false,
    redirectTo: session ? (session.role === 'admin' ? 'admin-dashboard' : 'dashboard') : 'welcome',
  };
}
