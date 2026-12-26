# Kharcha Paani admin panel redesign plan

**Approved and implemented.** The first implementation phase covered the global theme, shell, and dashboard. See [the design system](design-system/MASTER.md) for the tokens, layouts, and interaction standards.

## 1. Existing UI and application audit

### Stack and application structure

| Area | Repository finding |
|---|---|
| Runtime and build | React 19.3.1, JavaScript/JSX, Vite 8.3.x, npm, and React Router DOM 7.18.4. `main.jsx` renders in Strict Mode. `App.jsx` wraps the router in `ThemeProvider` and `AuthProvider`. The router imports every screen eagerly. |
| Tailwind CSS | Tailwind CSS 4.3.3 is wired through `@tailwindcss/vite`, `@import "tailwindcss"`, and a class-based dark variant. The build succeeds. `index.html`, `src/index.css`, and component utilities each apply parts of the palette and background. |
| shadcn/ui | No workspace `components.json`, generated component layer, or Radix/shadcn setup was found. The app uses local components and Tailwind classes. |
| React Bits | No SplitText source, React Bits dependency or registry configuration, or GSAP dependency was found in the application or lockfile. The installed design skill is independent of component installation. |
| Existing libraries | Keep Lucide, Recharts, React Hook Form, Zod, the Firebase client SDK, and the Firebase Admin SDK used by local scripts. Repository scripts support admin claims and manual inspection. The React screens are primarily read-only. |
| Auth and permissions | Email/password login uses Firebase Authentication. `AuthProvider` refreshes the token and checks the `admin` custom claim. `ProtectedRoute` routes anonymous users to `/login` and authenticated non-admin users to `/unauthorized` in configured mode. The existing unconfigured branch exposes a preview scaffold. The client's admin gate is independent of Firestore rule enforcement and of a user record's `isAdmin` field. |
| Firestore | Reads and aggregations use `users`, `households`, and `collectionGroup('expenses')`. Household detail uses the existing `members`, `expenses`, and `settlements` subcollections and user details query `households.memberIds`. Keep existing read paths, query shapes, field names, documents, and rule files. The existing rules contain an admin collection-group provision for expenses. |
| Runtime scope | Static audit covers the application entry points, routes, feature pages, shared components, services, formatters, and Firebase integration. Production records and authentication were outside the audit environment. Visual findings are based on component markup and styles because local headless browser capture was blocked. |

UI/UX Pro Max was verified at `.agents/skills/ui-ux-pro-max/SKILL.md` and the bundled Python CLI executed successfully. Its Minimalism & Swiss Style recommendation and dense dashboard setting inform the design system. The app brief determines Emerald, Inter, and operations-specific navigation.

### Priority findings

| Priority | Finding | Redesign response |
|---|---|---|
| High | Dashboard calls a count of every household “Active Households”. The amount sums 25 documents ordered by `createdAt`, or up to 50 unordered documents if the ordered read fails. A “Live” label sits on a one-shot snapshot. Failed counts become zero, and some feed failures become empty lists. | Label the household count correctly, disclose sample and date coverage, and give partial failures their own states. Show the time of the last successful refresh. |
| High | Trend buckets use day and month labels without a year and reverse insertion order from a query sorted by creation date. A missing expense date groups into “Recent”, and an empty result becomes a made-up “Today” chart point. Category totals are computed but lack a visual. | Derive sortable year and month keys from valid expense dates. Share the same covered records between totals, trend and category panels. Use an explicit empty or unavailable state. |
| High | `DataTable` puts navigation on mouse-clickable `tr` elements. The mobile drawer slides off-screen with its controls still present in the markup and has no focus management or Escape handling. Group view buttons lack tab semantics. The unused confirm dialog has no dialog semantics and only a light surface. | Use real row links, an accessible drawer, tabs, and context-aware dialog primitives. Add a skip link and explicit focus handling for route and overlay changes. |
| High | All user rows show an active indicator independent of a verified activity field. Household subcollection helpers swallow read errors, and several lists use ambiguous filtered empty states. | Use only recorded statuses and observable events. Distinguish no records, no matches, and refused or failed reads. Where a helper also serves another screen, preserve its callers when exposing error status. |
| Medium | Users, Groups, and Expenses duplicate search, refresh and cursor state. Search and category filtering only see the current page. Refresh fetches page one without synchronizing the cursor history and page number. The expense fallback can return a different-sized unordered subset without honoring the cursor. | Label local scope, provide clear filters, and keep rows and pagination state in sync. Disable cursor navigation while the unordered fallback is displayed. Preserve the ordered read and direct links. |
| Medium | The sidebar has a fixed 256 px desktop width from 768 px and no collapse control. The header repeats route titles and uses a static profile display. There are no detail breadcrumbs. Several panels rely on small, faint labels. | Use a compact tablet rail and collapsible desktop sidebar, one page heading, detail breadcrumbs, and an actionable profile menu. Give tables adequate space and keep metadata legible. |
| Medium | Slate and emerald utilities, opacity-based surfaces, repeated row and badge classes, large radii, gradients, broad transitions, hover scaling, and continuous animation create inconsistent density. Unauthorized, not-found, and auth-loading UI use light surfaces in dark mode. | Centralize tokens, consolidate shared component states, and use restrained elevation and motion. Apply both themes to public, protected, and transitional screens. |
| Medium | Login has visible labels, validation, and password reveal, but lacks explicit credential autocomplete hints and linked error text. Settings combines preferences, profile details, and a lengthy architecture panel. | Add email/username and current-password autocomplete, field error associations, and a concise sign-in layout. Organize Settings around account, appearance, and existing application information. |

## 2. Proposed design direction

Build a compact operations workspace around a neutral canvas, surface borders, and a single emerald action accent. Use a protected shell with a 224 px expanded sidebar, 64 px rail, and mobile drawer. Keep Dashboard, Users, Groups, Expenses, and Settings as the main destinations. Use the existing expense ledger as the transaction history and household settlement history in its existing location. Put a theme control and admin dropdown in the top bar. The dropdown links to existing settings and invokes existing sign-out. Preserve navigation between records, including expense URLs with `householdId` and links from households to members and from expenses to split participants.

Give the dashboard a short operational summary, four data-backed KPI cards, a trend panel and category comparison, then recent records. Lead with information admins can verify. Use a registration feed and newly created groups for activity already supported by timestamps, and a recent expense feed with the existing detail link. Keep fixed headers compact and use a labeled breadcrumb on nested records where it aids navigation.

## 3. Color and typography system

Use Inter across both themes, with tabular numerals and `en-IN` INR formatting. Use dark green text on a pale neutral canvas in light mode and light neutral text on charcoal in dark mode. Key colors include light primary `#08664A`, dark primary `#6EE7B7`, and backgrounds `#F6F8F7` and `#111815`. Use 28 px desktop page titles, 14 px body and table text, and a 12 px minimum for captions. Panels use a 12 px radius, controls use 8 px, and the layout follows a 4 px spacing base.

The design system defines semantic colors, both themes, text and control states, spacing, and measured contrast pairs. Keyboard review covers visible focus, focus order and restoration, reflow, target sizes, readable errors, and reduced motion. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## 4. Component architecture

| Layer | Planned responsibility |
|---|---|
| `src/index.css` and theme context | Define shared CSS variables and Tailwind v4 mappings, set document color scheme, retain the saved light/dark preference, and handle reduced motion and focus ring styling centrally. |
| `src/components/ui/` | Add app-owned shadcn/ui primitives selectively. Use buttons, inputs, badges, skeletons, and table building blocks where they simplify markup. Use one Radix-based family for Sheet/Dialog, Dropdown Menu, Alert Dialog, Tabs and Tooltip where behavior merits it. Use one toaster for action feedback. |
| Existing shared components | Evolve `StatCard`, `DataTable`, `LoadingState`, `EmptyState`, `ErrorState`, and `ConfirmDialog` into token-based components with accessible behavior. Make a common list toolbar and cursor controls once the three list pages share a proven interface. Give row navigation explicit links and row action names. |
| `AdminLayout`, `Sidebar`, `Header` | Centralize the existing route labels and URL paths, implement persistent desktop collapse and modal mobile navigation, and render profile, theme and breadcrumb controls. Maintain one main landmark and locate page titles in feature screens. |
| Feature pages and services | Keep domain-specific formatting, filters, and analytics in their features. Project existing query results into display metadata and availability states, and use existing currency and date formatters. Keep Firestore calls outside UI primitives. Use stable record keys, protect against stale async results, and consider loading the chart and screens by route given the baseline chunk size. |

## 5. Page-by-page redesign strategy

| Screen | Existing capability | Redesign |
|---|---|---|
| `/login` | Firebase email/password sign-in, validation, password visibility, theme switch, and unconfigured preview entry | Compact branded sign-in with accessible form fields, explicit credential autocomplete, inline error and busy states, and a single optional SplitText heading entrance. Keep returning users' requested destinations and the existing unauthorized redirect. |
| `/unauthorized`, protected-route loading, `*` | Access denied with login/sign-out, verification loading, and a catch-all return to dashboard | Share one token-based status layout. Keep actions obvious in both themes and use router links for in-app recovery. |
| `/dashboard` | Counts, sampled expense volume and chart, recent users and groups | Introduce KPI cards, monthly buckets, category bars, a date-range control for the sampled expense data, and linked recent expenses. Retain both recent user and household feeds. See the data contract below. |
| `/users` | Cursor-paginated records, search by name, email and UID, detail links | Use labeled page search, verified role metadata, and explicit user links. Keep creation date ordering from Firestore and offer clearly labeled current-page sorting where useful. Use profile-only `isAdmin` as record metadata, with the auth claim remaining authoritative for access. |
| `/users/:userId` | Read-only profile and linked household membership | Present identity and creation details before associated households. Keep links and invite code inspection available to the existing admin audience, and show membership availability separately from the user record. |
| `/groups` | Cursor-paginated groups, search by name, category, ID and invite code | Improve readable names, member count, created date, invite code, and detail link. Use explicit stored `isActive` values where present. Use an unknown or neutral state for missing values. |
| `/groups/:groupId` | Group metadata, expense ledger, member directory and settlement history | Use keyboard-operable tabs with independently scoped states. Keep member and expense navigation. Show monetary values, parties, and recorded settlement status if available. Label the 50-record limits on the ledger and settlement history. |
| `/expenses` | Global expense transaction history, page search, category filter, cursor paging, household and split metadata | Present as a financial ledger with right-aligned INR, exact date, category filter, properly scoped search and sorting, and clear fallback coverage. Preserve refresh, previous and next, and detail links with household context. |
| `/expenses/:expenseId` | Amount, date, household, payer, split type, notes and participant links | Put the exact amount and identifying details first, followed by notes and participants. Preserve household and user links and handle an absent `householdId` and missing documents as clear error states. |
| `/settings` | Theme controls, admin profile and app information | Use compact appearance and account sections with an explicit selected theme. Keep existing diagnostic information available in a lower-priority app information section. |

### Dashboard data contract

| Display | Evidence and implementation boundary |
|---|---|
| Registered users | Existing count of `users` documents. This measures registered profiles, so use “Registered users” and keep the definition available. |
| Households | Existing count of `households` documents. The `isActive` field is evidenced on individual records. A global active count needs a separately approved query and a verified field coverage policy. Use “Total households” for the current count. |
| Recorded expenses | Existing collection-group count. Present all-time count separately from analytics influenced by a sampled date filter. |
| Expense volume | Sum using the existing expense amount calculation, scoped to the displayed sample and selected dates. Show contributing record count. A verified all-time volume needs a data source with full coverage. |
| Monthly trend and date range | Filter the already fetched expense sample client-side with inclusive start and end calendar dates in Asia/Kolkata. Start with all available valid expense dates so historical samples are visible. Bucket chronological amounts by year and month using the expense `date` field. Keep missing or invalid dates out of time buckets and disclose their count. They remain part of the unfiltered sample total and category view. Missing months in a bounded sample are gaps or unobserved, with coverage visible alongside the chart. |
| Expense categories | Use actual `category` values with the existing `Other` fallback, and order horizontal bars by volume. Use the same filtered records as the expense volume. |
| Recent transactions | Use the ordered expense snapshot already read by the dashboard and show title, amount, date and household context if already available. Use the household ID from the document path to construct navigation. When the ordered read is unavailable, title the feed “Expense sample” and show the fallback coverage. |
| Recent user activity | Label existing `createdAt` results “New users” and keep “New households” based on their `createdAt`. Current data supports registration and creation events. |
| Settlements and analytics coverage | The current app reads settlement history per household, with examples of completed status. Global pending-settlement figures and a standalone reports module require verified source coverage and a separate product decision. The dashboard can surface the expense analytics using the existing sample. |

Keep the expense read shapes at the current ordered 25 and unordered fallback 50. When the fallback is taken, show “Limited expense sample” and the actual record count. A filter that matches no rows in a bounded sample should read “No matching expenses in this sample.” Treat count failures, missing dates, and empty query results as distinct states. Keep the selected date range scoped to the volume, trend, and category panels. All-time counts and the latest-record feeds retain their own scope.

## 6. Dependencies required after approval

| Dependency | Plan |
|---|---|
| Existing stack | Retain React, Vite, React Router, Tailwind v4, Lucide, Recharts, Firebase, React Hook Form, and Zod. Use native table markup with the existing Firestore paging. |
| shadcn/ui | Configure the existing Vite project for JavaScript output and CSS variables, including `components.json` and the import alias. Add only the selected registry source files and their declared runtime dependencies. Review the generated diff for Tailwind, Lucide and React compatibility. One primitive family covers keyboard and focus interactions. [Vite installation](https://ui.shadcn.com/docs/installation/vite), [JavaScript](https://ui.shadcn.com/docs/javascript), [Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4). |
| Toast notifications | Use the shadcn/ui Sonner integration and a single `sonner` dependency for brief feedback. Keep significant errors in the relevant page or dialog. [Sonner integration](https://ui.shadcn.com/docs/components/radix/sonner). |
| React Bits SplitText | The JSX Tailwind component is a targeted source import. If a local copy is supplied, reuse it. Otherwise add only the official component and its declared GSAP runtime, loaded with the login route. Respect reduced motion and keep the heading readable before and during any animation. [React Bits SplitText](https://reactbits.dev/text-animations/split-text). |
| Inter | Use one self-hosted variable font family through Fontsource. Retire the extra heading font when the theme phase switches typography. |

Browser validation exposed an incompatibility between the existing React Hook Form resolver and Zod 4. Implementation updated `@hookform/resolvers` from 3.9.1 to 5.9.2 and retained the existing email and password validation rules. [Resolver documentation](https://github.com/react-hook-form/resolvers#typescript).

## 7. Potential risks

| Risk | Treatment |
|---|---|
| Sampled data could be read as company-wide financial totals. | Put scope beside the values and next to date controls. Check raw sample rows against aggregation using local fixtures. Keep optional KPIs gated on verified data coverage. |
| Cursor and fallback semantics can make controls misleading. | Commit a cursor and page only with successful results. Retain the current view during refresh, retry the intended page, and keep unordered fallback pages visibly limited. Check stale responses and repeated navigation. |
| Theme conversion can introduce dark-mode regressions and focus obstructions. | Migrate tokens and primitive states first, then feature styles. Check keyboard navigation, 200% text zoom, compact and wide layouts, and rendered contrast on both themes. |
| Auth and deep links can regress during layout work. | Keep the current provider, guards, redirect and query-parameter contracts. Exercise anonymous, non-admin and admin outcomes in an authorized test setup. Preserve the unconfigured preview and give it accurate labeling. |
| Existing README contains a plaintext admin credential. | Track credential remediation separately from the redesign with the repository owner. Treat the credential as exposed if active. The value is omitted from these deliverables. |
| The initial Vite chunk already exceeds the reporting threshold. | Measure after each phase. Use route-level or chart-specific loading where it reduces initial work, retain tree-shaken Lucide imports, and load SplitText only on sign-in. |
| Lint currently fails before any redesign changes. | Use the baseline below during migration and resolve touched-code errors directly. Account for existing Node-script globals and Fast Refresh boundaries before the final quality report. |

## 8. Implementation sequence and verification

| Phase | Delivery and acceptance |
|---|---|
| 0 · Audit and design | Review this plan and the master design system. Proposed decisions that affect interpretation include the sampled expense scope, current-page list controls, and the dashboard time zone. |
| 1 · Theme, shell, dashboard | Add shared theme and interaction primitives, responsive navigation, theme control, profile dropdown and detail breadcrumbs. Introduce the dashboard presentation and explicit analytics scope. Verify theme persistence, drawer focus, route navigation, actual zero vs unavailable, ordered/fallback samples, date and year boundaries, and access to chart values without hover. |
| 2 · Shared components and records | Migrate Users, Groups, Expenses, their detail views and household tabs. Exercise filters, sortable columns, intentional empty states, previous/next/retry, row links, and long labels and values. Verify current Firestore paths and query contracts. |
| 3 · Authentication, status pages and settings | Update sign-in, unauthorized, loading, not-found and Settings. Verify form errors and focus, password reveal and autofill, reduced-motion heading, return path, session transitions and theme selection. |
| 4 · Integrated review | Check widths of 320, 375, 768, 1024 and 1440 CSS px and landscape. Smoke-test both themes, keyboard and screen readers, scrolling, data failures and recovery, and authorized Firebase integration against an approved test environment. Check production build and initial chunk sizes. Produce a final phase-by-phase results log. |

After each implementation phase run `npm run lint`, the app's test command if configured, and `npm run build`. Report the result, known baseline findings, and manual checks completed in that phase. Use approved test data for signed-in verification. Keep hosting, database structure, rules, and production writes outside the redesign scope.

### Phase 0 baseline results

| Check | Result |
|---|---|
| `npm run lint` | Failed with 60 errors and zero warnings. Findings include unused imports, Node `process` globals under the browser ESLint configuration, React Hooks state-in-effect diagnostics, and Fast Refresh boundary diagnostics. |
| `npm run test --if-present` | Completed without running tests. `package.json` does not define an application test script. |
| `npm run build -- --outDir <temporary-directory>` | Passed. Main JavaScript bundle was 1,438.73 kB minified and 424.27 kB gzip, with Vite's warning for chunks over 500 kB. The build used an isolated output directory. |
| Proposed token contrast | Calculated in both themes. The tested regular text, control boundaries, focus and chart pairs meet their numeric targets. Use browser checks to verify the implemented combinations. |
| Local visual smoke check | Headless Chrome and Edge failed to render during the baseline audit. Chrome checks ran during the integrated review. |

### Implementation results

| Phase | Lint and production build | Functional verification |
|---|---|---|
| 1 · Theme, shell, dashboard | Build passed. Lint reported 45 errors in code awaiting migration and existing config. | Checked dashboard calculations with local cases covering an Asia/Kolkata year boundary, missing dates, exact-day filters, empty ranges, category grouping, and real zero amounts. |
| 2 · Shared components and records | Build passed. Lint reported 20 errors in remaining authentication, settings, context, and script config. | Integrated browser checks passed for page-scoped search and filtering, sort headers, next/previous cursors, linked detail screens, household tabs and settlement history, and the limited expense fallback. |
| 3 · Authentication, status pages and settings | Lint and build passed. | Browser checks passed for validation focus, password reveal, non-admin denial, sign-out, admin deep-link return, preview entry, theme persistence, and not-found recovery. SplitText runs for normal motion and stays static under reduced motion. |
| 4 · Integrated review | Lint and production build passed. The entry script is 416.77 kB minified, down from 1,438.73 kB at baseline. The largest emitted chunk is 456.77 kB, below Vite's warning threshold. | Chrome smoke checks passed with local Firebase fixtures at 320, 375, 768, 1024 and 1440 CSS px, plus landscape, mobile focus restoration, desktop collapse, account-menu keyboard behavior, dashboard date filtering, and partial read failures. Desktop light and mobile dark screenshots were reviewed. |

The application has no npm `test` script. The browser checks used an isolated build with fixture records, and live Firebase verification remains pending. The Firestore rules and hosting files were preserved.
