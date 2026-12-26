# Kharcha Paani V2 dashboard review

The dashboard and application shell are ready for review. The split-screen sign-in and V2 page designs for Users, Groups, Expenses, Settings and detail views follow this checkpoint.

## Design direction

UI/UX Pro Max identified Data-Dense Dashboard and Bento Box Grid as suitable style patterns and recommended area charts for observed time series and a labeled donut for part-to-whole comparisons. The dashboard uses a wide expense-volume panel to anchor the layout, followed by smaller all-time counters. An original SVG of layered ledger sheets gives the expense panel a recognizable visual that reads independently of the chart data.

Geist supplies the display hierarchy and tabular numerals. Cool gray surfaces support the light theme, with charcoal surfaces in dark mode. Emerald marks finance and selected navigation. The grouped sidebar uses a custom Kharcha Paani mark and Motion's shared-layout active indicator. The desktop rail keeps icon labels available through keyboard-accessible tooltips.

| Shared token | Light | Dark |
|---|---|---|
| Canvas | `#F5F6F8` | `#101115` |
| Panel | `#FFFFFF` | `#181A20` |
| Sidebar | `#FAFBFC` | `#14151A` |
| Text | `#161920` | `#F0F1F5` |
| Secondary metadata | `#586271` | `#A5ADBC` |
| Primary accent | `#08664A` | `#6EE7B7` |

Measured sRGB contrast includes 5.71:1 for light metadata on canvas, 7.71:1 for dark metadata on panels, and 6.47:1 for the sample hero's supporting text against the brightest background stop. The sampled field boundaries are 3.40:1 in light and 4.64:1 in dark against muted surfaces.

The shell and dashboard use brief 180–300 ms transitions for navigation, controls and page entrances, with 350–480 ms card, counter and chart animations. The number ticker follows the Magic UI pattern and exposes the final formatted number to assistive technology. Motion and CSS skip entrance effects under reduced motion. Theme switching uses a native view transition where supported. [Motion layout](https://motion.dev/docs/react-layout-animations), [Magic UI Number Ticker](https://magicui.design/docs/components/number-ticker).

## Data presentation

- The lead panel reports the sampled expense amount. The three adjacent counters are all-time user, household and expense totals. The date popover filters only sampled expense analytics and uses India Standard Time.
- Four or more observed months render as an area chart with gaps for unobserved months. One to three observed months render as discrete columns. The monthly amounts table exposes exact values independently of the tooltip.
- Categories use a donut for nonnegative shares of a positive total. Signed or zero net data uses exact-value rows. More than five categories are grouped for the plotted view, with full amounts available in the expanded list.
- Recent transactions link to their expense records. Tabs expose the two existing registration feeds, households and users. Failed reads, missing dates, and incomplete Firestore samples have explicit states.

## Rendered review

These captures were rendered in local Chrome with synthetic fixture records. Fixture data is confined to the browser test environment.

| Viewport | Light | Dark |
|---|---|---|
| Desktop · 1440 × 1000 | [Screenshot](review-v2/desktop-light.png) | [Screenshot](review-v2/desktop-dark.png) |
| Tablet · 820 × 1080 | [Screenshot](review-v2/tablet-light.png) | [Screenshot](review-v2/tablet-dark.png) |
| Mobile · 390 × 844 | [Screenshot](review-v2/mobile-light.png) | [Screenshot](review-v2/mobile-dark.png) |

Chrome checks passed for counter animation, chart tooltips, donut highlighting, date filtering, single-period bars, signed amounts, partial and fallback reads, keyboard drawer and dropdown focus, theme persistence and transition, reduced motion, and existing sign-in and expense-detail navigation. Reflow passed at 320, 375, 768, 820, 1024 and 1440 CSS pixels and at 812 × 375 landscape. Lint and the production build passed. No npm application test script is configured. Live Firebase verification remains pending.
