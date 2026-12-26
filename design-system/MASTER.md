# Kharcha Paani design system

This is the source of truth for the React admin panel. The implemented tokens live in [the global stylesheet](../src/index.css). For delivery order and data scope, see [the redesign plan](../UI_REDESIGN_PLAN.md).

The [V2 dashboard review](V2_DASHBOARD.md) records the current shared palette, typography and motion, plus the dashboard-specific layout and chart decisions. The earlier specification below remains a reference for the other screens during the review.

## Design direction

Design for administrators who need to read financial records, understand what a figure represents, and move between related users, households, and expenses. Use an off-white or charcoal canvas, opaque panels, fine dividers, and emerald for primary actions, selected navigation, focus, and the main expense series. Use color sparingly so totals, dates, and classifications remain easy to scan. A single page heading establishes context. Tables, figures, and source scope provide the rest of the hierarchy.

UI/UX Pro Max was run from `.agents/skills/ui-ux-pro-max` with `enterprise data dashboard minimalism`, variance 2 and density 8. Its verified Minimalism & Swiss Style match informed the grid, restrained elevation, and compact layout. The React semantic HTML, keyboard focus, accessible authentication, and time-series searches informed interaction and chart choices. The project palette and Inter are tailored to the brief. The internal dashboard uses data and navigation as its entry point.

## Color tokens

Define these values in `:root` and `.dark` and expose them with Tailwind v4 `@theme inline`. Map shadcn/ui primitives to the same values so a dialog, table, and native field share one palette. Use `--border` as a decorative divider and `--input` for control boundaries that establish affordance.

| CSS token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `#F6F8F7` | `#111815` | Page canvas |
| `--card`, `--popover` | `#FFFFFF` | `#18221D` | Panels, top bar, sidebar, overlays |
| `--muted` | `#EEF3F0` | `#202E27` | Quiet panels and neutral control hover |
| `--surface-pressed` | `#E4ECE7` | `#293A31` | Neutral control pressed |
| `--foreground` | `#17231F` | `#F1F6F3` | Main text, headings and figures |
| `--secondary-foreground` | `#41544B` | `#C9D6CE` | Labels and secondary copy |
| `--muted-foreground` | `#52645B` | `#AEBFB4` | Captions, placeholders and metadata |
| `--border` | `#D9E3DD` | `#34453C` | Panel and table dividers |
| `--input` | `#718578` | `#82988B` | Field and required control boundaries |
| `--primary` | `#08664A` | `#6EE7B7` | Solid primary action |
| `--primary-hover` | `#07553E` | `#8CEFC8` | Primary hover |
| `--primary-pressed` | `#064431` | `#52D9A5` | Primary pressed |
| `--primary-foreground` | `#FFFFFF` | `#092A1D` | Text and icons on primary |
| `--accent` | `#E2F3EA` | `#203C30` | Selected navigation, selected controls |
| `--accent-pressed` | `#D1EBDD` | `#294E3D` | Selected control hover or pressed |
| `--accent-foreground` | `#07553E` | `#94F2C8` | Text, keyline and icons on accent |
| `--ring` | `#087354` | `#72ECC0` | Focus indicator |
| `--destructive` | `#A32B32` | `#FFA5AA` | Destructive action or error boundary |
| `--destructive-hover` | `#861F27` | `#FFBDC0` | Destructive hover |
| `--destructive-pressed` | `#72181F` | `#F58C93` | Destructive pressed |
| `--destructive-foreground` | `#FFFFFF` | `#3C151B` | Text and icons on destructive |
| `--overlay` | `rgb(17 24 21 / 54%)` | `rgb(0 0 0 / 66%)` | Modal and drawer scrim |

Map `--card-foreground` and `--popover-foreground` to `--foreground`, `--secondary` to `--muted`, and shadcn sidebar variables to their equivalent panel, border, selected, and focus roles. Set `color-scheme` with the applied theme so native controls follow it. Keep the `kp_admin_theme` preference and use the existing system preference on first use.

| Status token pair | Light text / surface | Dark text / surface | Usage |
|---|---|---|---|
| `--success-foreground` / `--success` | `#13563D` / `#E2F3EA` | `#A0F0CA` / `#203C30` | Confirmed positive state such as a recorded completed settlement |
| `--warning-foreground` / `--warning` | `#684300` / `#FFF2D9` | `#F8D48E` / `#3D2F18` | Partial coverage or a verified state requiring attention |
| `--error-foreground` / `--error` | `#8F272D` / `#FCE9EA` | `#FFB8BB` / `#402429` | Validation or a failed load |
| `--info-foreground` / `--info` | `#244C77` / `#E9F1FC` | `#BBD7FC` / `#23354A` | Read-only scope or contextual information |

Status labels carry meaning in text. Use muted styling for unknown status and actual stored values for record status. Use the regular foreground on muted surfaces for disabled controls when the label is still useful. Apply disabled semantics and remove hover and pressed treatment.

### Contrast verification

The proposed sRGB pairs were calculated with the WCAG relative-luminance formula. Values are ratios rounded to two decimals. The final UI also needs rendered review of composited states, inherited styles, and focus beside adjacent tokens in both themes. [WCAG 2.2 contrast requirements](https://www.w3.org/TR/WCAG22/#contrast-minimum).

| Pair | Light | Dark |
|---|---:|---:|
| Foreground on the four neutral surfaces, lowest | 13.46 | 11.02 |
| Secondary text on the four neutral surfaces, lowest | 6.73 | 8.02 |
| Muted text on the four neutral surfaces, lowest | 5.24 | 6.26 |
| Primary label across default, hover and pressed, lowest | 6.98 | 8.69 |
| Selected text on active and pressed accent, lowest | 7.00 | 7.02 |
| Destructive label across default, hover and pressed, lowest | 7.12 | 6.88 |
| Status text on its corresponding surface, lowest | 7.20 | 8.48 |
| Field boundary on neutral surfaces, lowest | 3.28 | 3.91 |
| Focus ring on neutral and selected surfaces, lowest | 4.63 | 6.43 |
| Chart series on card surface, lowest | 5.85 | 8.52 |

WCAG AA requires 4.5:1 for regular text, 3:1 for qualifying large text, and 3:1 for meaningful non-text indicators where applicable. Use a 2 px focus outline with a 2 px offset and a surface-colored gap on filled controls. Keep focus visible through sticky headers, modal overlays, and table scrolling. [WCAG 2.2 non-text contrast and focus](https://www.w3.org/TR/WCAG22/#non-text-contrast).

## Typography and shape

Use the self-hosted Inter variable family with `system-ui, sans-serif` fallback and `font-display: swap`. Enable tabular numbers for amounts, counts, and data columns. Use the existing `en-IN` currency formatting, align comparable amounts to the trailing edge, and let long names, currency, and identifiers wrap or scroll within the component. Use a system monospace fallback only for identifiers and invite codes.

| Role | Size / line height | Weight |
|---|---|---:|
| Page title | 28 / 36 px desktop, 24 / 32 px mobile | 650 |
| Sign-in title | 28 / 36 px | 650 |
| KPI value | 26 / 32 px, 24 / 30 px at narrow widths | 650 |
| Section title | 16 / 24 px | 600 |
| Body, fields, data rows | 14 / 20 px | 400 or 500 |
| Buttons, navigation, column labels | 13 or 14 / 20 px | 550 or 600 |
| Captions and timestamps | 12 / 18 px | 400 or 500 |

- **Spacing.** Use 4, 8, 12, 16, 20, 24, 32, and 48 px. Use 16–24 px inner panel padding, 12–16 px between related controls, and 24–32 px between sections.
- **Shape.** Use 6 px for compact labels, 8 px for controls, 12 px for panels and overlays. Avatars may be circular. Use a one-pixel border on panels. Reserve `0 12px 32px rgb(17 24 21 / 12%)` in light and `0 12px 32px rgb(0 0 0 / 30%)` in dark for floating overlays.
- **Controls.** Use 36 px compact and 40 px standard desktop controls, with 44 px minimum touch hit areas where controls are interactive. Data rows target 44–48 px. Use Lucide icons at 16 or 20 px, consistent stroke, and accessible names for icon-only actions.
- **Motion.** Use 120 ms for hover and pressed colors and 180 ms for drawer or rail transitions. Support `prefers-reduced-motion` with immediate state changes, static skeletons, and a static login heading. The only optional expressiveness is a brief, one-time word-level SplitText entrance on sign-in. Leave the form immediately usable and expose the heading as a single accessible name.

## Layout

| Viewport | Navigation | Main content |
|---|---|---|
| Below 768 px | Modal navigation drawer with visible close control and focus return | 16 px gutters. KPI grid adapts to one or two columns at available width. Charts and feeds stack. Toolbars wrap. |
| 768–1023 px | 64 px rail | 24 px gutters. Two-column KPI grid where content fits. Chart panels and lists use available width without compressing labels. |
| 1024 px and up | 224 px sidebar, collapsible to 64 px | 24–32 px gutters. Four KPI columns when available width supports the content. Trend and category panels share a row only when readable. |

Use a 60 px top bar, a maximum content width of 1440 px including gutters, and a semantic `main` landmark with a skip link. Use an opaque sidebar with the Kharcha Paani identity, grouped destinations, and a persistent active indicator. The selected item has a text label, treatment for the current location, and an emerald keyline. Keep rail names available to assistive technology and show tooltips on focus and hover. Detail breadcrumbs link back to the originating index and use `aria-current` for the current item. The top bar holds theme and profile controls. Record and filter interactions live below the page heading.

At 320 CSS px or equivalent zoom, keep the page frame free of horizontal overflow. A wide data table can scroll in a named region with visible keyboard focus where needed. Keep the table header, caption or accessible name, row links, and cell relationships available. Make important data visible without depending on hover, color, or a truncated identifier. [WCAG 2.2 reflow](https://www.w3.org/TR/WCAG22/#reflow).

## Components and states

| Component | Design contract |
|---|---|
| Button, link, input, select | Primary, secondary, quiet and destructive action variants. Use links for navigation, buttons for actions, native fields where suitable, explicit labels, and linked validation messages. Busy submit retains its label context and prevents duplicate requests. |
| KPI card | Label, exact value, and scope or freshness where it affects interpretation. Show an unavailable state when a request fails and a real zero when a completed read establishes it. Keep height stable during loading. |
| Data table and toolbar | Scope search, filters and sorting to the loaded dataset or page and label that scope. Use semantic headers and column alignment, explicit row links, `aria-sort` for sortable columns, and sensible cursor-based Previous and Next states. |
| Drawer, dropdown, tabs, dialog, confirmation | Use keyboard-tested primitives. Give overlays names, support Escape and focus return, and keep focus inside modal overlays. Use confirmation for an actual consequential action. Use tabs for the three household records panels. |
| Tooltip | Use for supplemental context on hover and focus. Keep each trigger independently named and place core instructions in visible text. |
| Loading, empty, error, toast | Use layout-shaped skeletons and one polite loading announcement per region. Distinguish initial empty, filtered empty and unavailable. Put retry by the failed content. Use toast for limited action feedback such as a sign-out failure, with inline errors where the task depends on the message. |

## Charts and financial content

Use `--chart-1` through `--chart-5` as `#087354`, `#285B94`, `#69439A`, `#8B4A17`, `#53685D` in light and `#6EE7B7`, `#9AC9FF`, `#CDB0FA`, `#F1B479`, `#AFBFB6` in dark. Use the first series color and a clear line with markers for monthly expenses. Use directly labeled horizontal bars for category comparison, with names and amounts available alongside the plot. Gridlines are decorative. Axis labels use muted foreground and exact currency values are available through tooltips and the matching HTML data table. Support keyboard access to value details and show a plain-language chart summary. Use a compact exact-value display when there are fewer than four month buckets.

Show dates in `en-IN`. For dashboard date-range arithmetic, use the documented `Asia/Kolkata` calendar and show its scope by the range control. Keep existing record detail formatting. Label dataset coverage on charts and totals in the same reading order as the values. State how many records contribute and whether the source is an ordered recent sample or an unordered limited fallback. Use registration timestamps for the user feed and the creation timestamp for new households. Display zero, missing data, incomplete coverage, and request failures with their own labels.
