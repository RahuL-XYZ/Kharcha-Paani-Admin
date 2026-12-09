# Kharcha Paani Admin Portal for Flutter Web

A Flutter Web audit interface for the existing Kharcha Paani Firebase project. It includes the dashboard, user and household inspection, global expense audit, and admin settings. The project lives alongside the React portal in this repository.

## Run locally

Use Flutter 3.50.1 stable with Dart 3.14.0. From this directory:

```sh
flutter pub get
flutter run -d chrome --dart-define-from-file=../.env.local
```

The existing React `.env.local` supplies the six `VITE_FIREBASE_*` values listed in [the web configuration template](../.env.example). For a separate environment, pass a JSON file with the same keys. These are public Firebase web configuration values. Sign in with an existing Firebase Email/Password account whose ID token carries the boolean `admin: true` claim.

## Verify

```sh
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
flutter build web --release --no-web-resources-cdn --dart-define-from-file=../.env.local
```

Browser integration tests require Node 24, a supported JDK for the Firebase emulator, and Chromium. Build the isolated bundle and install Playwright in this directory:

```sh
flutter build web --debug --no-web-resources-cdn --dart-define=FIREBASE_EMULATORS=true --output=.dart_tool/emulator-web
npm ci --prefix tool
npx --prefix tool playwright-core install chromium
```

From the repository root, run:

```sh
firebase emulators:exec --only auth,firestore --project demo-kharcha-paani --config firebase.flutter-emulators.json "npm --prefix kharcha_paani_admin_flutter/tool test"
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if using an installed Chrome or Chromium binary. The test suite uses synthetic records, localhost emulators, and the repository’s Firestore rules. FlutterFire restores the loopback Auth emulator before the saved session in debug builds. Firebase Hosting uses the JavaScript release build. Fonts and CanvasKit are served with the application, while FlutterFire loads Firebase’s web SDK resources.

## Migration documentation

- [React feature and Firestore mapping](MIGRATION_PLAN.md)
- [Feature parity and verification](FEATURE_PARITY.md)
- [Architecture](ARCHITECTURE.md)
- [Hosting and rollback](DEPLOYMENT.md)
- [Security review](SECURITY_REVIEW.md)
