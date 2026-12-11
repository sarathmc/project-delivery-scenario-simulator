# Phase 17.3 — Targeted Remediation and Validation Report

**Date:** 2026-12-11  
**Framework:** Angular 19.2.25; TypeScript 5.7.3  
**Validation runtime:** Node.js v22.23.5; npm 10.9.9  
**Repository branch:** `main`, tracking `origin/main`

## Executive summary

Phase 17.3 completed the two confirmed defects from the Phase 17.2 independent audit:

- The Reduced Team preset now retains the documented 40-point total-team sprint velocity.
- The three failing chart colors were replaced with measured accessible alternatives, and white chart boundaries preserve dataset separation.

Validation results:

- `npm ls --depth=0`: **pass**
- Unit/component tests: **44/44 passed**
- Playwright E2E: **9/9 passed**
- Production build: **passed**
- `git diff --check`: **passed**
- Gitleaks 8.30.1: **passed**, 2 commits scanned, no leaks
- `npm audit --omit=dev --json`: **failed, exit 1**, with 7 unresolved Angular production vulnerabilities

**Functional acceptance:** **PASS** for the remediated scope.  
**Production readiness:** **NO-GO** because the unresolved Angular security gate remains failing.

## Repository baseline and preservation status

Before remediation:

- Branch: `main`, tracking `origin/main`
- Modified files: **35**
- Untracked files: **32**
- Staged files: **0**
- Deleted files: **0**
- Diff: **35 files, 858 insertions, 149 deletions**
- `git diff --check`: passed with existing LF-to-CRLF working-copy warnings.

All existing modified, untracked, backup, and Markdown files were preserved. No package manifest or lockfile changed. No dependency installation, upgrade, staging, commit, push, reset, stash, checkout, clean, or GitHub setting change was performed.

At completion:

- Modified files: **35**
- Untracked files: **33**
- Staged files: **0**
- Deleted files: **0**
- Diff: **35 files, 900 insertions, 154 deletions**

The additional untracked file is the new chart contrast test. The required report is also untracked.

## Reduced Team defect and correction

The authoritative repository specification in [CALCULATION-ASSUMPTIONS.md](CALCULATION-ASSUMPTIONS.md) states:

- Team size: 3
- Total-team sprint velocity: 40 points
- Remaining workload: 240 points
- Scope: 10%
- Sprint duration: 2 weeks
- Blockers: 2 days
- Expected forecast: 7 sprints and 100 calendar days

The original preset incorrectly changed `sprintVelocity` to 20. The underlying calculation formula was correct: `sprintVelocity` is already the total-team capacity and must not be multiplied by or divided by team size.

The preset now changes only `teamSize`:

```ts
inputs: { ...DEFAULT_SCENARIO_INPUTS, teamSize: 3 }
```

The preset description was updated to state that the 40-point total-team velocity remains unchanged.

### Before and after

| Measure | Before | After |
|---|---:|---:|
| Team size | 3 | 3 |
| Sprint velocity | 20 | 40 |
| Effective sprint capacity | 20 | 40 |
| Adjusted workload | 264 | 264 |
| Estimated sprints | 14 | 7 |
| Delivery duration | 198 days | 100 days |

The corrected preset now propagates consistently through:

- KPI summary
- Delivery timeline
- Bar, line, and doughnut charts
- Scenario comparison
- Dynamic explanation

## Chart colors and measured contrast

The chart canvas background is the white chart card/background. Each graphical series color was measured against that actual white background.

| Series/use | Before | Before ratio | After | After ratio | Result |
|---|---|---:|---|---:|---|
| Muted bars | `#9bb2cb` | 2.18:1 | `#596f86` | 5.19:1 | Pass |
| Scope bars | `#e7a74f` | 2.09:1 | `#b45309` | 5.02:1 | Pass |
| Doughnut buffer | `#e7edf4` | 1.18:1 | `#526b84` | 5.53:1 | Pass |
| Primary bars/line | `#3c7fce` | 4.10:1 | `#3c7fce` | 4.10:1 | Pass |

The chart uses 1 px white boundaries for bar charts and a 2 px white boundary for doughnut segments. The boundary color contrasts at least 4.10:1 against every series color, preserving visual separation without requiring adjacent series colors to be mutually distinct at 3:1.

The line chart fill remains `#dcecff`; the `#3c7fce` line has a 3.42:1 contrast ratio against that fill.

## Source and test files changed

### Source

- `src/app/features/delivery-simulator/domain/models/scenario.model.ts`
- `src/app/features/delivery-simulator/components/forecast-visualizations/forecast-visualizations.component.ts`

### Tests

- `src/app/features/delivery-simulator/application/scenario.store.spec.ts`
- `src/app/features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page.spec.ts`
- `src/app/features/delivery-simulator/components/forecast-visualizations/forecast-visualizations.component.spec.ts`
- `e2e/scenario-simulator.spec.ts`

### Report

- `PHASE-17-3-TARGETED-REMEDIATION-AND-VALIDATION-REPORT.md`

No unrelated source or configuration files were changed.

## Test coverage added or updated

- Reduced Team unit expectation: team size 3, velocity 40, 7 sprints, 100 days.
- Independent regression assertion: changing team size does not change total-team velocity.
- Component assertion: corrected preset updates KPIs, chart rows, timeline length, and dynamic explanation.
- Playwright assertion: corrected preset values, KPI/chart values, and explanation text.
- Chart contrast test: every chart series color is measured against the white chart background.
- Chart synchronization test: chart datasets remain equal to the data-table row values.
- Existing date overflow and blank-date tests remain unchanged and passed.
- Other four preset expectations remain unchanged.

## Validation results

All commands used Node.js `v22.23.5` and npm `10.9.9`.

| Check | Exact command | Exit code | Result |
|---|---|---:|---|
| Dependency tree | `npm ls --depth=0` | 0 | Pass; Angular 19.2.25, CLI 19.2.27, CDK 19.2.19, TypeScript 5.7.3, RxJS 7.8.2 |
| Unit/component tests | `npm test -- --watch=false --browsers=ChromeHeadless` | 0 | **44/44 passed** |
| Playwright E2E | `npm run e2e` | 0 | **9/9 passed** |
| Production build | `npm run build` | 0 | Pass; initial 259.44 kB raw / 75.37 kB estimated transfer |
| Diff check | `git diff --check` | 0 | Pass; existing LF-to-CRLF warnings only |
| Gitleaks | `gitleaks git --redact --no-banner --exit-code 1 .` | 0 | Pass; Gitleaks 8.30.1, 2 commits scanned, no leaks |
| Production audit | `npm audit --omit=dev --json` | 1 | Fail; 7 vulnerabilities (4 high, 3 moderate) |

## Gitleaks scope

The scan used:

```text
gitleaks git --redact --no-banner --exit-code 1 .
```

Scope:

- Git-tracked history for the two commits currently present.
- Redacted output.
- No generated cache files were scanned as source.
- No untracked working-tree files were included.

Result: **0 findings, 0 confirmed secrets, 0 unresolved findings**.

## Production audit

`npm audit --omit=dev --json` still reports:

- 7 vulnerabilities
- 4 high
- 3 moderate
- 0 critical

Affected packages:

- `@angular/common`
- `@angular/compiler`
- `@angular/core`
- `@angular/forms`
- `@angular/platform-browser`
- `@angular/platform-browser-dynamic`
- `@angular/router`

Representative advisory IDs include:

- `GHSA-48r7-hpm6-gfxm`
- `GHSA-39pv-4j6c-2g6v`
- `GHSA-jhpw-976m-542j`
- `GHSA-p297-fm68-3q8c`
- `GHSA-jfgx-762w-99vr`
- `GHSA-58w9-8g37-x9v5`
- `GHSA-jj27-h5hq-8x99`
- `GHSA-hh8m-fm6v-7cvg`
- `GHSA-rgjc-h3x7-9mwg`
- `GHSA-ff3f-86qr-9cv3`
- `GHSA-62vg-58rm-qff7`

The suggested fix is Angular 22.3.3, a breaking major upgrade. No fix, override, suppression, or dependency change was applied.

## Remaining accessibility verification gaps

- No manual screen-reader verification was performed.
- No manual 200%/400% zoom or text-resize verification was performed.
- No touch-target-size audit was performed.
- No complete manual WCAG 2.2 AA conformance review was performed.
- Automated chart contrast coverage now verifies dataset colors against the actual white chart background, but does not replace manual visual review.

## Final acceptance and production readiness

**Functional acceptance:** **PASS** for the confirmed Phase 17.2 defects and their regression coverage.

**Accessibility remediation:** **PASS** for the measured chart graphical contrast defect. A complete WCAG 2.2 AA claim remains unsupported because manual assistive-technology and zoom/text-resize verification are outstanding.

**Production readiness:** **NO-GO**. The application is functionally validated and the build passes, but unresolved Angular 19 production advisories remain a hard release gate.
