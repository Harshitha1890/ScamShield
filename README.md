# ScamShield – Smart Digital Investment Scam Prevention System

ScamShield is a client-side cybersecurity web application built to help users detect, understand, and document fraudulent investment messages, deceptive URLs, and social-media scam patterns before transferring funds or sharing sensitive credentials. It includes both a **User Panel** and a **Demonstration Admin Panel** powered by browser `LocalStorage`.

> **Important Disclaimers:**
> - **Heuristic Analysis Only:** ScamShield performs offline heuristic pattern matching. Risk scores (0–100) are heuristic risk indicators—**not** verified probabilities of fraud or live threat-intelligence verdicts.
> - **Browser-Scoped Storage:** All accounts, sessions, scans, reports, false-positive feedback, and admin edits are stored locally in the current browser’s `LocalStorage`. There is no centralized multi-user database.
> - **Client-Side Auth Boundary:** User registration, user login, and administrator login run locally using salted SHA-256 credential hashes in `LocalStorage`. Production authentication and role-based access control require a secure backend server, HTTP-only session tokens, and server-side RBAC.

---

## Technology Stack

- **Frontend:** React 18 (JavaScript)
- **Build Tool:** Vite 5
- **Styling:** Custom CSS design system (`src/index.css`)
- **Icons:** Lucide React
- **Detection Engine:** Pure client-side JavaScript configurable weighted heuristic rule engine
- **Persistence:** Browser `LocalStorage`
- **Testing:** Node.js built-in test runner (`node --test`)

No backend, external database, paid API, or external AI API is used.

---

## Project Folder Structure

```text
ScamShield/
├── public/
│   └── shield.svg
├── src/
│   ├── components/
│   │   ├── ConfirmModal.jsx
│   │   ├── FeedbackWidget.jsx
│   │   ├── Header.jsx
│   │   ├── Navigation.jsx
│   │   ├── RiskBadge.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── data/
│   │   └── sampleData.js
│   ├── detection/
│   │   ├── messageDetector.js
│   │   ├── riskScoring.js
│   │   └── urlDetector.js
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AwarenessManagement.jsx
│   │   │   ├── DetectionManagement.jsx
│   │   │   ├── FeedbackManagement.jsx
│   │   │   ├── PatternMonitoring.jsx
│   │   │   └── ReportManagement.jsx
│   │   ├── Dashboard.jsx
│   │   ├── MessageScanner.jsx
│   │   ├── MyReports.jsx
│   │   ├── PrivacySettings.jsx
│   │   ├── ReportHistory.jsx
│   │   ├── ReportScam.jsx
│   │   ├── SafetyCentre.jsx
│   │   └── URLScanner.jsx
│   ├── utils/
│   │   └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── admin.test.js
│   ├── detection.test.js
│   └── storage.test.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Application Roles & Features

### 0. Public Entry & Role-Based Authentication
- **Welcome Page (`#/welcome`):** ScamShield branding, purpose overview, and dedicated **User Login**, **Register**, and **Admin Login** entry points.
- **User Authentication (`#/login`, `#/register`):** Registration (`Name`, `Email`, `Password`, `Confirm Password` with password visibility toggles), login validation, session persistence, `My Profile` (`#/profile`), and `Logout`. Public registration always creates `role: "user"`.
- **Administrator Authentication (`#/admin-login`):** Separate Admin Login restricted to authorized administrator accounts (public admin registration is disabled). Seeded local demo admin credentials: `admin@scamshield.local` / `Admin@2026!`.
- **Route Guards:** Unauthenticated requests redirect to `#/login` or `#/admin-login`; standard `user` accounts attempting to visit `#/admin/*` routes are blocked and redirected to `#/dashboard`.

### 1. User Panel (User-Scoped Data)
- **User Dashboard (`#/dashboard`):** Live per-user KPIs (`Total Scans`, `Suspicious Detections`, `High-Risk Detections`, `Submitted Reports`), recent scan activity, recent report statuses, and quick actions.
- **Message Scanner & URL Scanner:** Weighted heuristic detection with explainable indicator breakdowns, recommended safety actions, detection limitation notes, and inline **Report False Positive** feedback submission.
- **Report Scam & My Reports:** Submit suspicious messages, URLs, social media accounts, or apps; receive a unique `SS-YYYYMMDD-XXXXX` reference ID; track review status (`Pending`, `Under Review`, `Resolved`, `Rejected`) and internal review notes; clear user report history with confirmation.
- **Scan History:** Search and filter the signed-in user's message/URL scans and clear scan history independently of other users or submitted reports.
- **Safety Centre:** Dynamic published educational guides plus India-specific cybercrime reporting guidance (**1930** helpline and `https://cybercrime.gov.in/`).
- **Privacy, Settings & My Profile:** LocalStorage privacy boundaries, detection limitations, personal data clearing controls, display-name editing, and logout.

### 2. Admin Panel (Demonstration Mode)
- **Admin Dashboard:** Real metrics from `LocalStorage` (total/message/URL scans, report status queue counts, high-risk detections), data-driven charts (Reports by Category, Status Distribution, Daily Scanning Activity), and recent reports.
- **Report Management:** Search/filter all stored reports by status, category, ID, or keyword; inspect full details; add internal notes; update statuses (`Pending`, `Under Review`, `Resolved`, `Rejected`) with confirmation dialogs; export sanitized **CSV** records.
- **Suspicious Pattern Monitoring:** Aggregates repeated suspicious URLs, frequently reported accounts/apps, recurring scam phrases, and top reported categories—explicitly labeled as unverified user allegations or heuristic signals.
- **Detection Management:** View, toggle, and calibrate weights (5–50) for all 15 message rules and 8 URL rules with live effect on scans, safety guards preventing disabling all rules, and reset-to-defaults confirmation.
- **Awareness Content Management:** Create, edit, publish/unpublish, delete (with confirmation), and restore Safety Centre educational articles.
- **User Feedback Management:** Review user-submitted false-positive feedback and update review status (`New`, `Reviewed`, `Acknowledged`, `Dismissed`) with admin notes.

---

## How Detection & Risk Scoring Work

1. **Message Detector (`src/detection/messageDetector.js`):** Evaluates 15 weighted scam indicator rules (guaranteed returns, unrealistic profits, doubling/tripling claims, urgency, limited-time offers, advance fees, personal/UPI transfers, suspicious payments, OTP/banking/KYC requests, Telegram/WhatsApp invites, institution impersonation, unverified apps). Handles negations and standard market-risk disclosures.
2. **URL Detector (`src/detection/urlDetector.js`):** Parses URLs locally without making network requests or opening links—checking raw IPs, URL shorteners, brand lookalikes/typosquatting, high-risk TLDs/keywords, deep subdomains, Punycode/homoglyphs, `@`/redirect structures, and `HTTP` vs `HTTPS` transport signals.
3. **Normalized Scoring (`src/detection/riskScoring.js`):** Applies `normalizeRiskScore()` (`0–100`) so admin weight adjustments and multi-rule matches stay bounded (`0–24` Low Risk, `25–59` Suspicious, `60–100` High Risk).

---

## How LocalStorage Is Used

`src/utils/storage.js` and `src/utils/auth.js` manage browser-scoped collections:
- `scamshield_users_v1` — registered user accounts and seeded demo admin account (salted SHA-256 hashes)
- `scamshield_session_v1` — active authenticated session (`userId`, `name`, `email`, `role`)
- `scamshield_message_scans_v1` — message scan history (tagged with `userId`)
- `scamshield_url_scans_v1` — URL scan history (tagged with `userId`)
- `scamshield_scam_reports_v1` — user-submitted scam allegations (tagged with `userId`; legacy items normalized safely)
- `scamshield_feedback_v1` — false-positive feedback entries (tagged with `userId`)
- `scamshield_rule_config_v1` — admin detection rule overrides
- `scamshield_awareness_articles_v1` — Safety Centre articles & publish states

---

## Setup & Running Locally

```bash
# Install dependencies
npm install

# Run unit & integration tests
npm test

# Start development server
npm run dev

# Build for production
npm run build
```

---

## Known Limitations

1. **Single-Browser Persistence:** `LocalStorage` is local to one browser profile; reports and admin updates are not shared across users or devices.
2. **Demonstration-Only Role Switching:** Client-side role selection cannot enforce real security; production deployments require backend authentication, authorization, and database persistence.
3. **Offline Heuristics:** No live WHOIS, SSL inspection, phishing blocklists, or SEBI/RBI API verification.
