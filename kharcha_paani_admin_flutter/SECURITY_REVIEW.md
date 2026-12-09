# Security review

| Finding | Status |
| --- | --- |
| Legacy credential remediation. | Coordinate account rotation, session revocation, and repository cleanup before production cutover. The Flutter browser release contains no production administrator credentials or Admin SDK keys. |
| The legacy workspace contains a Git-ignored service-account file. | Flutter initialization and deployment packaging use public web app values only. The Hosting deploy job uses Workload Identity Federation. |
| The React app verifies a token claim and bypasses its routes in setup mode. | Flutter requires the exact boolean `admin: true` token claim and fails closed when Firebase settings or claim verification are unavailable. Firestore rules govern actual data access. |
| Some existing mobile reads are broad. | `users` reads are available to authenticated users, and active household reads are available to authenticated users under the current rules. The admin-wide expense collection-group read is protected by the custom claim. Review existing mobile access patterns before tightening shared rules. |
| Existing household membership and role rules are permissive. | Review member write permissions, membership transitions, and role integrity together with the mobile app. Production rules and data were outside the Flutter deployment path. |
| Browser bundle, signed-in state and logs. | Frontend settings include public Firebase client identifiers. Session errors use fixed application messages. The repository fetches privileged views from the server and has no production write operation or persistent Firestore cache. |
| Dependencies and licensing. | Dart dependencies are locked. Pub reported no known advisories during resolution, and npm audit reported zero known vulnerabilities in the browser test package. The Inter and Plus Jakarta Sans OFL notices are bundled. Flutter packages use permissive BSD, MIT or Apache terms, including the Lucide icon package and its upstream notices. Playwright is an Apache-licensed development-only dependency. |

Rule tests use the repository baseline with two synthetic accounts. They confirm that a Firestore profile `isAdmin` flag grants no admin-wide expense access. A distinct Auth token with the administrator custom claim grants the expected audit reads. Production deployments can have rule or index drift, so the emulator results apply to the checked-in rules.

The GitHub workflow grants OIDC write permission to the preview job only. Hosting’s publish path is the Flutter build directory. No rule, index, IAM, or live Hosting release deployment is part of that job.
