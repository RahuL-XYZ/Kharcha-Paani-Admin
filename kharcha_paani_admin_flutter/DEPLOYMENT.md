# Firebase Hosting deployment

The root Firebase config publishes the React `dist` directory. Flutter’s separate [firebase.json](firebase.json) publishes `build/web`, with SPA rewrites for direct routes, revalidation for index and bootstrap files, and immutable caching for content-hashed app files. Missing compiled assets return a 404. The renderer downloads in parallel from Flutter’s CDN. [Flutter Web cache guidance](https://docs.flutter.dev/platform-integration/web/faq#how-do-i-configure-my-cache-headers)

## Deploy to the preview channel

From this directory, build with the existing Firebase web application settings and publish only to the named preview channel:

```sh
flutter pub get --enforce-lockfile
flutter build web --release --web-content-hash --dart-define-from-file=../.env.local
firebase hosting:channel:deploy flutter-migration --expires 7d --project kharchapaani-890b8 --config firebase.json --no-authorized-domains
```

The preview uses the existing project and production Auth/Firestore configuration. The Flutter portal makes read-only Firestore requests. Use the local emulators for writes and synthetic account testing. A preview is served on its own temporary URL. [Firebase Hosting preview documentation](https://firebase.google.com/docs/hosting/manage-hosting-resources#set_the_expiration_of_a_preview_channel)

## GitHub Actions

The [Flutter Web workflow](../.github/workflows/flutter-web.yml) checks dependency resolution against the lockfile, formatting, analysis, Flutter tests, the web release, and the browser/emulator suite. A push to `feat/flutter-web-admin` or a manual dispatch deploys to the `flutter-migration` channel through the `firebase-preview` GitHub environment after verification passes, then opens a protected deep link on the published preview in Chromium.

Configure these GitHub environment variables with the existing public web app values:

- `FIREBASE_API_KEY`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_PROJECT_ID` set to `kharchapaani-890b8`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_APP_ID`

The configured `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_HOSTING_SERVICE_ACCOUNT` variables select the dedicated, keyless Hosting deploy identity. The provider checks the repository and owner IDs, workflow path, allowed branches, and preview environment. The repository principal has `roles/iam.workloadIdentityUser` on the service account, which has `roles/firebasehosting.admin` on the Firebase project. The deployment command targets the preview channel and skips Firebase Auth domain changes. [Google Cloud OIDC authentication for GitHub Actions](https://github.com/google-github-actions/auth#workload-identity-federation-through-a-service-account)

## Firestore index and release checks

The existing project has a descending single-field index with collection-group scope for `expenses.createdAt`. The app can use the index for globally newest-first pagination. If the ordered query is unavailable, the audit pages by document order and sorts each visible page by date, and the dashboard identifies its bounded fallback sample. [Firestore index reference](https://firebase.google.com/docs/firestore/query-data/index-overview)

Before any approved production cutover, open the preview using an authorized account, compare representative dashboard counts and records, and check the legacy security findings. Capture the current live Hosting release ID in Firebase Console. A rollback can use the captured release in Hosting’s release history, or redeploy React from its root `dist` configuration after restoring the desired React revision. While using the preview, rollback consists of continuing to use the existing live React URL. [Firebase Hosting release and rollback reference](https://firebase.google.com/docs/hosting/manage-hosting-resources#roll_back_a_release)
