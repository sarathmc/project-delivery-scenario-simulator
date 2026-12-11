# Phase 15 — Targeted Quality Remediation Report

**Date:** 2026-12-09  
**Framework baseline:** Angular 19 (unchanged)  
**Decision:** **REMEDIATION COMPLETE WITH LIMITATIONS**  
**Production release:** **NO-GO**

## Executive summary

Completed the targeted chart-accessibility and responsive-quality remediation without changing calculation logic, Angular/TypeScript dependencies, package manifests, lockfile, CI gates, or the five documented scenario behaviors. Each of the four Chart.js visualizations has a named and described canvas plus a keyboard-disclosed semantic HTML data table sourced from the same computed rows as the chart. Added regression coverage for table/data synchronization, dynamic forecast updates, workspace overlap and zero-size controls, keyboard operation, and documented scenario calculation semantics. Increased keyboard-focus contrast using the existing accent color.

Validation used the requested, checksum-verified Node.js `22.23.5` and npm `10.9.9` runtime. `npm ls`, 23 unit/component tests, five Playwright tests, production build, `git diff --check`, and a redacted Gitleaks candidate-file scan passed. The required production-only `npm audit --omit=dev` returned its expected failure: seven known Angular records (four high, three moderate). No suggested force/breaking upgrade was applied. Five actual screenshots were captured. The browser-only Playwright path worked; the earlier IDE DevTools CLI daemon timeout was not reproduced, but its exact cause was not established.

This does not establish full WCAG 2.2 AA conformance: no physical screen-reader/assistive-technology review or complete accessibility audit was performed. The known Angular production security findings remain unresolved. **Production remains NO-GO.**

## Starting state and preservation

Before implementation, `git status --short` showed existing modifications to documentation, chart visualization source/styles, dashboard tests, and E2E tests, as well as numerous untracked historical reports. These were treated as pre-existing user work and preserved; no reset, staging, commit, push, or GitHub setting change was performed. `package.json` and `package-lock.json` remain unchanged. No dependency was added.

## Phase 14 findings addressed

### Chart accessibility

| Chart | Accessible name and description | Structured equivalent |
|---|---|---|
| Baseline vs. revised | Canvas references the chart heading and descriptive calendar-day summary. | Disclosure table with caption, column headers, and Baseline/Revised row headers. |
| Workload distribution | Canvas references the chart heading and explanation of remaining work, added scope, and adjusted total. | Disclosure table with caption, column headers, and workload-component row headers. |
| Remaining workload | Canvas references the chart heading and the per-sprint burn-down description. | Disclosure table with a row for Start and every modeled sprint. |
| Utilized vs. buffer | Canvas references the chart heading and capacity-distribution description. | Disclosure table with caption, column headers, and utilization/buffer row headers. |

For every table, `<caption>` supplies its name; `<th scope="col">` and `<th scope="row">` express header relationships; the table references the chart’s descriptive text. Native `<details>/<summary>` keeps longer data sets optional, and the scroll region supports keyboard focus for overflow. Canvas and table rows use shared Angular computed row signals, so displayed table values are generated from the same values supplied to Chart.js and recalculate together. No second calculation path or dependency was introduced.

The component-level and global keyboard focus rings now use the existing blue accent instead of the prior pale-blue color. Responsive Playwright checks cover visible chart cards and data tables at mobile, tablet, and desktop widths.

### Confirmed behavior and calculation regression protection

No business calculation code changed. Added an independent expected-value test for existing scenario semantics:

- **Original Plan:** existing expected values remain 264 adjusted points, 7 sprints, 100 calendar days, and 40 points of total-team sprint capacity.
- **Increased Scope:** a 50% scope increase on 240 points yields 360 adjusted points and 9 sprints at 40 points per sprint.
- **Reduced Team:** changing team size does not multiply or divide the documented whole-team velocity; effective capacity remains 40 points per sprint.
- **Additional Blockers:** increasing blocker delay from 2 to 10 days adds exactly 8 calendar days (108 total in the test scenario).
- **Overtime Enabled:** existing calculation tests continue to assert the documented 10% uplift (44 points per sprint) and sprint ceiling (6 sprints).

Existing calculation tests also continue to cover calendar-day arithmetic, leap dates, invalid dates/inputs, and completion-date overflow. The current validator does not permit a zero-workload input (minimum 10), so no zero-work feature or calculation behavior was added. Scope, velocity, blocker, overtime, date, KPI, and chart calculation logic was otherwise left untouched.

## Browser tooling investigation and visual evidence

`playwright.config.ts` already uses `@playwright/test`, the installed Chrome channel, and the Angular dev server; no alternative automation framework was added. Playwright’s local Chromium cache was present and the configured system Chrome was version `157.0.8103.79`. The successful browser run reported Chrome Headless `157.0.0.0`.

The Phase 14 failure concerned the separate WebStorm Chrome DevTools CLI daemon before browser startup. A long-lived `chrome-devtools-mcp` daemon process was present, but no matching PID-timeout diagnostic was found in the targeted IDE log search; evidence is insufficient to determine whether its PID state was stale or why that invocation timed out. The failure did not recur through the existing Playwright runner, which launched Chrome and completed all tests. The IDE daemon issue is therefore isolated from the application test result, not claimed as fixed.

Playwright captured these actual screenshots under `test-results/`:

| Screenshot | Viewport / content | Result |
|---|---|---|
| `phase-15-viewport-375.png` | 375 × 900 mobile viewport | Captured; no horizontal document overflow, overlapping checked layout groups, or zero-size controls. |
| `phase-15-viewport-768.png` | 768 × 900 tablet viewport | Captured; same responsive assertions passed. |
| `phase-15-viewport-1280.png` | 1280 × 900 desktop viewport | Captured; same responsive assertions passed. |
| `phase-15-chart-data-table-mobile.png` | 375 px wide with the expanded sprint data table | Captured; table/document fit the viewport and updated rows reached zero. |
| `phase-15-scenario-comparison.png` | 1280 px desktop scenario comparison | Captured while a saved scenario was selected for comparison. |

The browser assertions check chart-card/workspace/KPI bounding-box overlap, horizontal overflow, nonzero button/input/select/disclosure sizes, responsive table width, chart accessible names/descriptions, semantic table headers, keyboard focus/Enter activation, table updates, reduced-motion preference, and the no-saved-plans empty state. Screenshots and automated geometry checks are evidence of browser execution; they are not a substitute for a complete manual visual review or assistive-technology test.

## Files changed

### Phase 15 additions

- `src/styles.scss` — higher-contrast shared `:focus-visible` ring.
- `src/app/features/delivery-simulator/components/forecast-visualizations/forecast-visualizations.component.scss` — ensure the chart table’s more-specific focus rule uses the accent color.
- `src/app/features/delivery-simulator/domain/calculators/delivery.calculator.spec.ts` — independent expected-value checks for increased scope, reduced team/whole-team velocity, and blocker-day behavior.
- `e2e/scenario-simulator.spec.ts` — extend the existing responsive browser test with overlap and zero-size-control checks. This file already had user changes at the start of the task; those changes were preserved.
- `PHASE-15-TARGETED-QUALITY-REMEDIATION-REPORT.md` — this report.

### Existing user changes preserved and validated

The initial worktree already contained the chart row/data-table implementation in `forecast-visualizations.component.ts` and `.html`, its styles, dashboard chart/table assertions in `simulator-dashboard.page.spec.ts`, and accessibility/screenshot E2E changes. These are not represented as newly authored by Phase 15; they were retained, tested, and supplemented as described above. Existing modified Markdown and untracked historical reports were also preserved.

## Validation results

All commands below ran with Node `v22.23.5` and npm `10.9.9`, except where an instruction explicitly prevented the command. Node was downloaded to a temporary directory and its official published SHA-256 was verified; no project runtime/dependency files were changed.

| Check | Command | Result |
|---|---|---|
| Runtime | `node --version`; `npm --version` | `v22.23.5`; `10.9.9`. |
| Dependency tree | `npm ls` | Pass; no invalid/missing top-level packages. |
| Unit/component suite | `npm test -- --watch=false --browsers=ChromeHeadless` | **23/23 pass.** The count is above the historical 21-test baseline due to chart/table coverage already present in the initial worktree and the new scenario regression test. |
| Playwright E2E | `npm run e2e` | **5/5 pass**, including the added chart accessibility and responsive checks. The suite’s pre-existing worktree additions account for the fifth test beyond the Phase 14 baseline of four. |
| Production build | `npm run build` | Pass. Initial bundle 249.07 kB raw / 72.57 kB estimated transfer; simulator dashboard chunk 263.39 kB raw / 75.54 kB estimated transfer. |
| Whitespace/conflict check | `git diff --check` | Pass (exit 0). Git emitted only existing LF-to-CRLF working-copy warnings. |
| Gitleaks candidates | Gitleaks `8.30.1`, redacted directory scan over a temporary copy of `git ls-files --cached --others --exclude-standard` | **99 candidates, exit 0, no findings.** The final scan included this updated Phase 15 report; the pinned release archive checksum was verified. |
| Production dependency audit | `npm audit --omit=dev` | **Expected failure, exit 1:** 7 vulnerable Angular production records (4 high, 3 moderate). npm's suggested fix crosses to Angular 22.3.2; no fix or dependency change was applied. |
| Dependency manifests | `git status --short -- package.json package-lock.json` | No changes. |

## Findings not addressed and reasons

- **DevTools CLI PID timeout:** not reproducible using configured Playwright; no IDE daemon diagnosis sufficient to claim its root cause. Keep it as an IDE tooling limitation if that specific CLI is required.
- **Formal WCAG 2.2 AA / assistive-technology verification:** not performed. Playwright verifies browser accessibility-tree names/descriptions, table semantics, focus behavior, and responsive behavior only. No blanket WCAG-compliance claim is made.
- **Manual visual review:** screenshots and automated geometry checks are available, but no separate human pixel-by-pixel review was recorded.
- **Production Angular findings:** not remediated. The Phase 15 `npm audit --omit=dev` reproduced the known 7 findings; Angular remains on 19, with no unsupported upgrade, force-fix, suppression, override, or weakened gate.
- **Scenario preset concern:** no additional presets were added. Phase 14 found no documented requirement for more presets, and the five existing behaviors were protected with tests rather than expanded.
- **Zero-work scenario:** not changed because the current input validator disallows zero remaining workload; there was no evidence authorizing a domain behavior change.

## Regression analysis and remaining defects

- No source-level calculation logic, state-management architecture, persistence behavior, scenario data, or dependency graph was changed.
- Chart tables and visual data derive from shared computed row signals; unit assertions compare table values to each chart dataset, and a forecast-input change is verified in the browser.
- Existing saved-scenario comparison, CRUD, persistence, export, reset, overtime, and reduced-motion flows passed the current automated tests.
- No confirmed functional defect remains from the reviewed Phase 14 report. The remaining known release blocker is the Angular production dependency audit; the identified accessibility and visual-review limitations remain unverified rather than silently treated as passed.

## Release readiness and final assessment

**Application remediation:** targeted chart data alternatives, keyboard use, focus contrast, responsive assertions, and regression protection are implemented and automated validation passed.

**Accessibility/visual qualification:** improved and browser-tested, but not a full WCAG 2.2 AA assessment; screen-reader and manual visual review remain outstanding.

**Production:** **NO-GO.** The known seven Angular production vulnerability records remain unresolved. Functional tests and a passing production build do not clear the security gate or establish production security.

**Final decision: REMEDIATION COMPLETE WITH LIMITATIONS.** This decision applies to the targeted Phase 15 code work only. It does not authorize production release, dependency changes, staging, commits, pushes, or final Markdown cleanup.
