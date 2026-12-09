# Feature parity and migration verification

Checked items have code and verification evidence. The [migration plan](MIGRATION_PLAN.md) maps the React source, and the [architecture](ARCHITECTURE.md) documents the implemented data flow.

- [x] Firebase Email/Password sign-in form, validation, password visibility, sign-out, and denial for accounts without an administrator claim. Widget tests cover form and role flows. The browser run opened a seeded expense with a Firebase Auth emulator session.
- [x] Claim-based route protection and restoration of the full expense URL. Pure routing and widget tests cover session loading, session errors, unsafe return destinations, and protected deep links. The production-configured build reached sign-in from a direct expense URL in Chromium on loopback.
- [x] Dashboard aggregate and sample calculation logic. Unit tests verify INR formatting, legacy number and timestamp shapes, cross-year trend buckets, undated expenses, and sample totals.
- [x] User list, case-insensitive page search, cursor history and refresh/error controls. Widget tests exercise search, empty results, next/previous navigation and linked household details.
- [x] Chromium and Firebase emulator integration. The browser run verified a persisted admin session across reload, history traversal, the dashboard, direct expense record links, expense search, category filtering, both pagination directions, and all three household tabs across desktop, tablet and mobile widths. It exercised sign-out and the regular-user denial screen. Emulator Firestore rules enforced the administrator claim for the global expense query.
- [x] Production release build with the existing Firebase web app configuration. Dependency resolution, formatting, static analysis and all eight Flutter tests passed.
- [x] Separate Firebase preview. The preview deep route returned the Flutter build’s index, the expected HTML content type and the cache/security headers. Firebase reported the same live React version before and after publication, and the live homepage served a React asset.
- [x] Preview-origin interactive smoke with local release assets. Chromium opened the public preview, preserved the direct expense URL through the sign-in redirect, initialized the expected Firebase project, and toggled the theme.
- [x] Production Firestore aggregate and ordered query verification. A read-only check verified all three aggregate counts and a 25-record, newest-first expense query after the collection-group index was ready.
- [x] GitHub preview environment and keyless deployment identity configured for the migration workflow.
- [ ] Sign-in and record comparison using an authorized production admin session. The integration tests use synthetic records and the checked-in Firestore rules.

The [GitHub Actions runs](https://github.com/RahuL-XYZ/Kharcha-Paani-Admin/actions/workflows/flutter-web.yml) record verification, preview deployment, and a Chromium smoke test that fetches all assets from Hosting.

## Release and operational differences

The Flutter dashboard labels the count of all household documents “Total Households.” It shows a clear empty trend state and identifies fallback expense samples. The portal follows the React audit scope, which contains read-only record views. The Active user badge describes the presence of a profile in the audit list. Firebase Authentication controls account access.

Production Firestore reports the descending collection-group index for `expenses.createdAt` as ready. The original collection-scope index entries were preserved. When the ordered query is unavailable, expense records are cursor-paginated in document order and date-sorted within each visible page. The dashboard’s fallback volume covers up to 50 sampled documents.

Flutter preview release `a96c73ac7b7c00e8` was published on 9 December 2026 and expires 16 December 2026 at 1:14 p.m. IST. Production stayed on React release `e67113b9f728bcee`. [Open the Flutter preview](https://kharchapaani-890b8--flutter-migration-zrs27ewq.web.app)

See [Deployment](DEPLOYMENT.md) for build, workflow setup and rollback. See [Security review](SECURITY_REVIEW.md) for credential and rules follow-up.
