# React to Flutter Web migration plan

The migration starts from `ee50975` on the current React branch. The Flutter project has its own build, dependencies, and Hosting config. The React source, root Firebase configuration, and mobile data contract remain the rollback baseline.

| React source | Existing behavior and Flutter mapping |
| --- | --- |
| `src/app/router.jsx`, `App.jsx`, `main.jsx` | GoRouter keeps `/`, `/login`, `/unauthorized`, the five admin routes, three detail routes, and the not-found screen. Preserve expense household context and the intended destination at login. |
| `features/auth`, `lib/firebase.js` | FlutterFire uses the existing Firebase web app and email/password accounts. Use local browser persistence, ID token changes, and a strict boolean `admin` claim. Preserve form validation, password visibility, theme control, loading, unauthorized access, and logout. Missing configuration fails closed. |
| `AdminLayout`, `Header`, `Sidebar`, `ThemeContext`, `index.css` | Flutter Material 3 shell with a 256px dark sidebar, responsive drawer, 64px header, page labels, account identity, and the emerald/slate palette. Keep the stored `kp_admin_theme` preference, Inter body and Plus Jakarta Sans headings, desktop and mobile layouts, and keyboard focus. |
| `DashboardPage`, `dashboardService`, `StatCard` | Count users, household documents, and expense documents via aggregation. Label the all-household count “Total Households.” Preserve the 25-record latest expense volume sample and bounded fallback. Render an INR trend chart and newest five users and households with links. The source computes category totals with no UI consumer. |
| `UsersPage`, `UserDetailsPage`, `usersService` | Ten records per page, newest first, with page-local case-insensitive name/email/UID search and refresh. Display profile, role badge, joined date, UID and associated households via `array-contains`. |
| `GroupsPage`, `GroupDetailsPage`, `groupsService` | Ten records per page, newest first, with page-local name/category/invite-code/ID search. Show invite codes, member count and metadata, and tabs for ledger, members and settlements. Ledger totals cover the fetched expenses. |
| `ExpensesPage`, `ExpenseDetailsPage`, `expensesService` | Fifteen records per page, newest first where indexed. Preserve page-local title/group/category/ID search, category dropdown, INR, split and participant details, payer UID, notes, and group links. |
| `SettingsPage` | Persistent appearance selection, authenticated identity and claim, and Flutter/Firebase build diagnostics. |
| `DataTable`, `LoadingState`, `EmptyState`, `ErrorState`, `formatters.js` | Reusable horizontal tables, hoverable route links, cursor navigation, retry and missing-record states, selectable detail fields, INR and local date formatting. |
| `ConfirmDialog`, `src/assets`, `public/icons.svg`, `scripts` | Confirmation component and template artwork have no active route callers. Node admin bootstrap/inspection scripts stay outside the web app. Existing UI has no Firestore create, edit or delete actions. |
| `firebase.json`, `.firebaserc`, `firestore.rules` | Separate Hosting config publishes `build/web` with SPA rewrites, controlled cache headers and preview-only deployment. Existing rules govern production and serve as the baseline for isolated emulator tests. |

## Firestore contract

| Path | Fields consumed |
| --- | --- |
| `users/{uid}` | `name`, `email`, `isAdmin` (profile display only), `createdAt` |
| `households/{id}` | `name`, `inviteCode`, `category`, `memberIds`, `memberCount`, `createdAt` |
| `households/{id}/members/{uid}` | `name`, `email`, `role` |
| `households/{id}/expenses/{id}` and `collectionGroup('expenses')` | `title`, `amount`, `category`, `splitType`, `date`, `createdAt`, `paidBy`, `participants`, `notes`; parent ID comes from the document path |
| `households/{id}/settlements/{id}` | `amount`, `fromUser`, `toUser`, `createdAt` (order) |

Implement the Flutter shell and Firebase adapters first, then the views and repositories, then unit, widget and isolated Firebase verification. Build the release, validate the same URL paths in a browser, and publish a preview if deploy access is available. Track individual acceptance checks in FEATURE_PARITY.md.
