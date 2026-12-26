clear# Kharcha Paani Admin Panel — Initial Audit Report

**Audit Date:** 2026-12-26  
**Scope:** Full read-only repository audit (Phases 1–7 baseline). No source code, configuration, dependencies, or Firestore rules have been modified.

---

## 1. Executive Summary

The **Kharcha Paani Admin Panel** is a compact, well-structured React 19 + Vite 8 + Tailwind CSS v4 + Firebase 13 application (~50 files in `src/` and 4 Node.js admin scripts in `scripts/`). The frontend code itself has strong baseline hygiene: `npm run lint` passes cleanly with zero errors/warnings, `npm run build` succeeds in `1.68s`, there are no XSS sinks (`dangerouslySetInnerHTML`, `eval`, etc.), open redirects are guarded, and admin claims are verified via `user.getIdTokenResult(true)`.

However, the audit identified **2 Critical**, **2 High**, **3 Medium**, **4 Low**, and several **Informational** findings — primarily around **hardcoded admin credentials in a Git-tracked script**, **privilege-escalation gaps in `firestore.rules`**, **20 vulnerable npm dependencies reported by `npm audit`**, **a fail-open `ProtectedRoute` preview fallback**, and **missing hosting security headers**.

---

## 2. Baseline Checks

| Check | Result |
| --- | --- |
| `npm run lint` (`eslint .`) | Passed (0 errors, 0 warnings) |
| `npm run build` (`vite build`) | Passed in `1.68s` (3,241 modules transformed) |
| `npm audit` | **20 vulnerabilities** (3 critical, 7 high, 10 moderate) — all fixable via `npm audit fix` |
| Git tracking of secrets | `.env.local`, `service-account.json`, `firestore-debug.log` are **not** tracked and are in `.gitignore`. **`scripts/create-admin-user.js` is tracked in Git.** |

### Baseline Production Bundle (Top Chunks)

| Asset | Raw Size | Gzip Size | Notes |
| --- | ---: | ---: | --- |
| `dist/assets/ExpenseCharts-CCUZh-ul.js` | 477.23 kB | 134.18 kB | Lazy-loaded Recharts bundle |
| `dist/assets/formatters-CdP5oPJJ.js` | 456.76 kB | 137.85 kB | Shared Rollup/Rolldown chunk (includes Firestore vendor code) |
| `dist/assets/index-D98ATFKX.js` | 417.02 kB | 130.17 kB | Main entry bundle |
| `dist/assets/LoginPage-D9sY5_WD.js` | 198.83 kB | 67.94 kB | Inflated by `gsap` + `SplitText` used solely for the login heading |
| `dist/assets/AdminLayout-DpQlPbQQ.js` | 154.01 kB | 47.72 kB | Shell, Motion, Radix primitives |
| `dist/assets/Combination-B1hFSKLq.js` | 133.44 kB | 49.55 kB | Shared vendor chunk |
| `dist/assets/index-DGYPmbtW.css` | 72.01 kB | 14.58 kB | Tailwind CSS v4 output |
| `dist/assets/DashboardPage-BdlpzeId.js` | 55.45 kB | 19.50 kB | Dashboard route chunk |

---

## 3. Architecture & Data Flow Summary

- **Entry point:** [src/main.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/main.jsx) → [src/app/App.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/app/App.jsx) (`ThemeProvider` → `AuthProvider` → `RouterProvider`).
- **Routing:** [src/app/router.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/app/router.jsx) uses lazy-loaded routes via `createBrowserRouter`:
  - Public: `/login`, `/unauthorized`, `*`
  - Protected (via `AdminLayout` → `ProtectedRoute`): `/dashboard`, `/users`, `/users/:userId`, `/groups`, `/groups/:groupId`, `/expenses`, `/expenses/:expenseId`, `/settings`
- **Firebase client:** [src/lib/firebase.js](file:///c:/Users/rahul/kharcha-paani-admin/src/lib/firebase.js) and [src/lib/firestore.js](file:///c:/Users/rahul/kharcha-paani-admin/src/lib/firestore.js) initialize Firebase Auth and Firestore (read-only queries from the UI; no `onSnapshot` real-time listeners).
- **Auth & Authorization:** [src/features/auth/AuthProvider.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/features/auth/AuthProvider.jsx) refreshes ID tokens with `getIdTokenResult(true)` and checks `claims.admin`.
- **Services:**
  - [usersService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/users/usersService.js) — `users` list/count/detail and `households` membership lookup.
  - [groupsService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/groups/groupsService.js) — `households` list/count/detail, `members`, `expenses`, and `settlements` subcollections.
  - [expensesService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/expenses/expensesService.js) — `collectionGroup('expenses')` with fallback query when composite index is missing, count, and detail fetch.
  - [dashboardService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/dashboard/dashboardService.js) — deduplicated in-flight `Promise.allSettled` aggregation.
- **Note on verification limits:** Cannot verify from this repository whether the live Firebase project's deployed Firestore rules match local `firestore.rules`, or whether Firebase App Check / Storage rules are configured.

---

## 4. Security Findings

### Critical

#### C-1. Hardcoded Administrator Credentials in Git-Tracked Script
- **File:** [scripts/create-admin-user.js](file:///c:/Users/rahul/kharcha-paani-admin/scripts/create-admin-user.js#L18-L21), lines 66–67
- **Evidence:** Contains a hardcoded administrator email and plaintext password (**redacted**), prints the password to stdout, and automatically resets the existing user's password and grants `{ admin: true }` when run. The file is tracked in Git (`git ls-files scripts/`).
- **Impact:** Anyone with repository access can obtain admin credentials and take over the admin account if the password is still active.
- **Remediation:** Immediately rotate the administrator password in Firebase Authentication. Remove hardcoded credentials from `scripts/create-admin-user.js` (read from CLI/env or deprecate in favor of `scripts/set-admin-claim.js`). If the repository is shared or public, rewrite Git history only with explicit approval.

#### C-2. Privilege Escalation in Firestore Rules (`users` and `members` Subcollection)
- **File:** [firestore.rules](file:///c:/Users/rahul/kharcha-paani-admin/firestore.rules#L34-L39), [firestore.rules](file:///c:/Users/rahul/kharcha-paani-admin/firestore.rules#L66-L80)
- **Evidence:**
  1. `match /users/{userId}` allows `write: if isOwner(userId) || isAdmin();` with no field restriction. Any user can set `isAdmin: true` on their own profile document (which the UI renders as an "Admin" badge in `UsersPage` / `UserDetailsPage`, and any future code trusting `users/{uid}.isAdmin` would be compromised).
  2. `match /households/{householdId}/members/{memberId}` allows `create: if isAdmin() || (isAuthenticated() && (isOwner(memberId) || ...))` and `update, delete: if isAdmin() || (isHouseholdMember(householdId) && (isOwner(memberId) || isHouseholdOwner(householdId)))` without restricting `role` or verifying membership in the parent household.
- **Impact:** Any authenticated non-admin user can create a `members/{ownUid}` document with `role: 'owner'` inside **any** household, gaining owner-level control and read/write/delete access to all expenses and settlements in that household.
- **Remediation:** Restrict `users/{userId}` writes so users cannot create/modify `isAdmin` or privileged fields. Restrict `members/{memberId}` creation/updates so non-admins cannot assign `role: 'owner'` or join arbitrary households without server-side validation (e.g., Cloud Function for invite-code joining).

### High

#### H-1. Overly Permissive Firestore Read & Update Rules (PII / Invite Code Exposure)
- **File:** [firestore.rules](file:///c:/Users/rahul/kharcha-paani-admin/firestore.rules#L35-L62)
- **Evidence:**
  - `users/{userId}` has `allow read: if isAuthenticated();` — exposes every user's profile (`email`, `name`, `photoUrl`, `isAdmin`) to any authenticated user.
  - `households/{householdId}` allows reading any document with `resource.data.isActive == true`, exposing active households' `memberIds`, `inviteCode`, and metadata to any authenticated user.
  - `households/{householdId}` update rule allows any authenticated user to append themselves to `memberIds` without verifying `inviteCode` server-side or validating `memberCount`.
- **Impact:** Enumeration and disclosure of PII and household metadata, plus unauthorized joining of any household if its ID is known or enumerated.
- **Remediation:** Scope `users/{userId}` reads to `isOwner(userId) || isAdmin()` (or shared-household members if required by the mobile app). Move invite-code lookup/joining into a callable Cloud Function and restrict household reads to `isAdmin()` or actual members.

#### H-2. Vulnerable npm Dependencies (20 advisories: 3 Critical, 7 High, 10 Moderate)
- **Command:** `npm audit`
- **Summary:**
  - **Critical:** `vite` (`8.3.0–8.3.6`, GHSA-p4f5-76q4-ffq7 — dev server RCE when network-exposed), `cross-spawn` (`7.0.0–7.1.0`, Windows command/argument injection), `websocket-driver` (`<=0.8.2`, DoS/memory exhaustion).
  - **High:** `react-router` / `react-router-dom` (`7.0.0–7.18.4`, prototype pollution & DoS advisories), `@grpc/grpc-js` (transitive via `firebase`), `es-toolkit` (template injection).
  - **Moderate:** `fast-xml-parser`, `glob`/`rimraf`/`minimatch`, `semver`.
- **Remediation:** Run `npm audit fix` (non-breaking) after approval and verify lint + build + tests. Do **not** run `npm audit fix --force`.

### Medium

#### M-1. Fail-Open Auth Guard When Firebase Config Is Missing
- **Files:** [src/features/auth/ProtectedRoute.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/features/auth/ProtectedRoute.jsx#L17-L20), [src/lib/firebase.js](file:///c:/Users/rahul/kharcha-paani-admin/src/lib/firebase.js#L4-L11)
- **Evidence:** When `isFirebaseConfigured` is false, `ProtectedRoute` returns `children` (bypassing auth redirect) and `firebase.js` uses hardcoded dummy fallback strings.
- **Impact:** An accidental production build missing `VITE_FIREBASE_*` env vars exposes the admin shell UI instead of failing closed. (Firestore rules still protect backend data.)
- **Remediation:** Restrict preview bypass strictly to explicit dev mode (`import.meta.env.DEV && import.meta.env.VITE_ALLOW_PREVIEW === 'true'`) or remove the bypass and render a clear configuration error state in production.

#### M-2. Missing Security Headers and CSP in Firebase Hosting
- **File:** [firebase.json](file:///c:/Users/rahul/kharcha-paani-admin/firebase.json#L17-L37)
- **Evidence:** Only `Cache-Control` headers are configured. Missing `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` (or CSP `frame-ancestors 'none'`), `Referrer-Policy`, and `Permissions-Policy`. Hashed JS/CSS cache headers also omit `immutable`.
- **Remediation:** Add baseline security headers and a tested CSP tailored to Firebase Auth/Firestore endpoints.

#### M-3. Local Sensitive / Debug Artifacts in Workspace Root
- **Files:** `service-account.json` (git-ignored, not tracked), `firestore-debug.log` (git-ignored, not tracked, 20.7 kB).
- **Evidence:** Admin SDK private key resides in the workspace root.
- **Remediation:** Move `service-account.json` outside the repository folder and delete `firestore-debug.log`.

### Low

#### L-1. Missing React Error Boundary / Route `errorElement`
- **Files:** [src/app/App.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/app/App.jsx), [src/app/router.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/app/router.jsx)
- **Impact:** Uncaught render errors produce a blank screen instead of a recoverable fallback UI.

#### L-2. Console Logging & Expensive Count Fallback in Services
- **Files:** [usersService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/users/usersService.js), [groupsService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/groups/groupsService.js), [expensesService.js](file:///c:/Users/rahul/kharcha-paani-admin/src/features/expenses/expensesService.js)
- **Evidence:** 14 `console.error`/`console.warn` calls log raw error messages/IDs. All three `get*Count()` helpers fall back to full collection scans (`getDocs(collection(...))`) if `getCountFromServer` fails.
- **Impact:** Potential excessive Firestore read costs and minor internal error disclosure in production consoles.

#### L-3. Unused `authError` State Storing Raw Error Message
- **File:** [src/features/auth/AuthProvider.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/features/auth/AuthProvider.jsx#L16)
- **Evidence:** `authError` is stored via `setAuthError(error.message)` and exposed on context, but never read by any component.

#### L-4. Minor Defensive Edge Case in Expense Link
- **File:** [src/features/expenses/ExpensesPage.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/features/expenses/ExpensesPage.jsx#L11)
- **Evidence:** Always appends `?householdId=` even if `row.householdId` is missing (whereas `DashboardActivity.jsx` guards on `record.householdId`).

### Informational / Positive Findings
- Zero uses of `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval`, `new Function`, or `document.write`.
- `LoginPage.jsx` validates post-login redirect paths against open redirects (`pathname.startsWith('/') && !pathname.startsWith('//')`).
- `localStorage` only stores non-sensitive UI preferences (`kp_admin_theme`, `kp_admin_sidebar`).
- No private keys or service-account JSON content found in Git-tracked files.

---

## 5. Dead Code, Unused Assets & Dependencies

Verified via recursive grep across `src/` and `index.html`:

| Category | Item | References | Action |
| --- | --- | ---: | --- |
| Unused Component | [src/components/ConfirmDialog.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/components/ConfirmDialog.jsx) | 1 (self only) | Safe to remove (also enables removing `@radix-ui/react-alert-dialog`) |
| Unused Dependency | `@radix-ui/react-alert-dialog` | 1 (`ConfirmDialog.jsx` only) | Safe to remove with `ConfirmDialog.jsx` |
| Unused Assets | `src/assets/hero.png` (13.1 kB), `src/assets/react.svg` (4.1 kB), `src/assets/vite.svg` (8.7 kB), `public/icons.svg` (5.0 kB) | 0 | Safe to remove (Vite template leftovers) |
| Unused State | `authError` in [AuthProvider.jsx](file:///c:/Users/rahul/kharcha-paani-admin/src/features/auth/AuthProvider.jsx) | 4 (all inside `AuthProvider.jsx`) | Safe to remove |
| Heavy Single-Use Deps | `gsap`, `@gsap/react` (only used by `SplitText.jsx` for the login heading) | 1 file | Optional optimization: replace with existing `motion/react` to shrink `LoginPage` chunk (~198 kB raw / ~68 kB gzip) |
| Unused/Temp File | `firestore-debug.log` (20.7 kB) | 0 | Safe to delete (git-ignored) |

*Note:* `src/components/ui/LICENSE.react-bits.md` should be kept for attribution/licensing. `firebase-admin` is in `devDependencies` for `scripts/*.js` and is not bundled into `dist/`.

---

## 6. Proposed Incremental Implementation Plan (Awaiting Approval)

1. **Secrets & Critical Security (Requires Approval First)**
   - You rotate the admin password in Firebase Console.
   - Refactor `scripts/create-admin-user.js` to remove hardcoded credentials (read from env/CLI) or remove it in favor of `scripts/set-admin-claim.js`.
   - Harden `firestore.rules` (do **not** deploy without checking mobile app compatibility and explicit approval).
   - Remove `firestore-debug.log`; recommend moving `service-account.json` outside the repo.

2. **Dead Code & Unused Dependencies Cleanup**
   - Remove `src/components/ConfirmDialog.jsx` and uninstall `@radix-ui/react-alert-dialog`.
   - Remove unused Vite template assets (`src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`).
   - Remove unused `authError` state from `AuthProvider.jsx`.

3. **Dependency Security Updates**
   - Run `npm audit fix` (non-breaking only — never `--force`).
   - Verify `npm run lint`, `npm run build`, and `npm audit`.

4. **Security Hardening & Production Readiness**
   - Restrict `ProtectedRoute` preview bypass so production builds fail closed when Firebase env vars are missing.
   - Add security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and a Firebase-compatible CSP) and `immutable` cache headers to `firebase.json`.
   - Add a root React Error Boundary (and/or router `errorElement`).
   - Clean up noisy production `console.error`/`console.warn` calls in services and guard `get*Count()` fallback against unbounded full-collection scans.
   - Fix minor empty `householdId` query string in `ExpensesPage.jsx`.

5. **Optional Bundle Optimization (Approval Needed)**
   - Replace `gsap`/`SplitText` on the login heading with the already-bundled `motion/react` and remove `gsap` + `@gsap/react` (expected significant reduction in `LoginPage` chunk size).

6. **Final Verification & Report Update**
   - Re-run `npm run lint`, `npm run build`, and `npm audit`.
   - Update `AUDIT_REPORT.md` with before/after bundle sizes, fixed vs. unresolved vulnerabilities, and manual verification checklist.

---

## 7. Items Requiring Your Decision

1. **Firestore Rules (`C-2`, `H-1`):** Do you want me to draft hardened `firestore.rules` here (without deploying), taking into account how your companion mobile app queries `users` and joins `households`?
2. **`scripts/create-admin-user.js` (`C-1`):** Should I refactor it to read credentials from environment variables, or delete it and keep only `scripts/set-admin-claim.js`?
3. **Optional `gsap` removal (Step 5):** Should I replace `SplitText` with `motion/react` to shrink the login page bundle, or keep `gsap` as-is?
4. **Approval to proceed:** Let me know which phases above you approve to execute.
