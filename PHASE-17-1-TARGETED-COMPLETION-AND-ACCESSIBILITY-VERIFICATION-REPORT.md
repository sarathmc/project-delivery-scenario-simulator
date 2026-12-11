# Phase 17.1 — Targeted Completion and Accessibility Verification

**Audit date:** 2026-12-11  
**Framework baseline:** Angular 19.2.25; TypeScript 5.7.3  
**Validation runtime:** Node.js v22.23.5; npm 10.9.9  
**Repository state:** `main`, tracking `origin/main`

## Executive summary

Phase 17.1 completed the remaining identified gaps and independently verified the implementation.

- The five presets, date overflow handling, blank-date validation, and existing accessibility work remain intact.
- Automated computed-style contrast regression coverage now checks normal text, interactive controls, boundaries, focus indicators, graphical status indicators, chart icons, and hero text.
- Scenario deletion focus restoration now correctly targets the next item, the immediately previous item for a final-item deletion, or the scenario-name field when the list becomes empty.
- Live-region announcements use an incrementing announcement identity so identical consecutive messages cause a DOM replacement without timers or a clear/set timeout sequence.
- Custom Plan clears the active preset indicator without changing inputs.
- The invalid-date control now restores the last valid date and preserves the forecast.
- Unit/component tests: **40/40 passed**.
- Playwright E2E: **9/9 passed**.
- Production build: **passed**.
- Gitleaks 8.30.1: **2 commits scanned; no leaks found**.
- Production audit: **failed as expected** with 7 Angular 19 findings (4 high, 3 moderate).

**Functional acceptance:** **RECOMMENDED** for the Phase 17.1 scope.  
**Engineering quality:** **RECOMMENDED** with the documented accessibility/manual-review limitations.  
**Production release:** **NO-GO** because the unsuppressed Angular production audit remains failing.

## Baseline repository state

Before implementation, the repository had:

- Branch: `main`, tracking `origin/main`
- Modified files: **35**
- Untracked files: **29**
- Staged files: **0**
- Diff: **35 files, 705 insertions, 149 deletions**
- Angular: **19.2.x**; resolved packages were 19.2.25
- Node requirement: `>=22.0.0 <23.0.0`
- Existing backup files ending in `~`: preserved
- `package.json` and `package-lock.json`: unchanged

No existing Markdown report was deleted. No PowerShell script was executed. No Git staging, commit, push, reset, revert, or GitHub setting change was performed.

## Remaining gaps identified

1. The status-dot graphical indicator measured 2.90:1 against white, below the 3:1 non-text threshold.
2. No component-level tests existed for deletion focus restoration.
3. Identical consecutive status messages reused the same signal value and could not reliably trigger an assistive-technology announcement.
4. Custom Plan was only a display option; selecting it did not explicitly clear the active preset state.
5. The date control retained an invalid DOM value after validation instead of restoring the last valid date.
6. The existing date E2E assertion expected a persisted default date even though invalid input is intentionally not persisted.
7. The existing chart-disclosure E2E selectors assumed native `<summary>` had a button role in every browser build.
8. The existing `chart-data-disclosure-label.directive.ts` had an untyped DOM call that prevented the unit suite from compiling.

## Changes made

### Accessibility contrast

- Darkened the status-dot and live-indicator color from `#42aa78` to `#2d9662`.
- Added `accessibility-contrast.spec.ts`, which reads actual computed styles from the rendered Angular application and verifies contrast ratios.
- Added coverage for:
  - Normal text and large text.
  - Primary, outline, subtle, and delete controls.
  - Input and panel boundaries.
  - Error text and storage alerts.
  - Focus indicator color and 3 px outline.
  - Status/live indicators.
  - Chart icons.
  - Hero text against the darkest gradient stop.

No theme switch exists; only the supported light theme was tested.

### Focus management

- Corrected deletion adjacency so deleting the final scenario focuses the immediately previous scenario instead of the first scenario.
- Added component-level tests for:
  - Next scenario after deletion.
  - Previous scenario after deleting the final item.
  - Scenario-name field when no scenario remains.
  - No focus movement for an unknown deletion ID.
- Preset selection, reset, save, load, rename, compare, and export flows do not move focus unnecessarily.

### Live-region announcements

- Replaced the plain status string with an announcement object containing `{ id, message }`.
- Added `announce()` to increment the identity for every operation.
- Updated the status region to render a keyed child span, causing identical text to replace the DOM node without timers.
- Added unit and browser assertions for identical consecutive preset announcements.
- Verified all requested operation categories:
  - Preset selection.
  - Reset.
  - Save.
  - Load.
  - Rename.
  - Delete.
  - Compare.
  - Export.
  - KPI updates.

### Custom Plan behavior

No repository requirement explicitly defines Custom Plan. The existing UI label and domain model indicate that it represents manually edited inputs. Phase 17.1 therefore implements the narrow behavior implied by that label:

- Selecting Custom Plan sets the active preset indicator to `null`.
- Current inputs remain unchanged.
- The next valid manual input update derives the matching preset indicator if the resulting values exactly match a built-in preset.
- Applying a preset or resetting restores an explicit preset indicator.

This does not invent a new calculation or data rule.

### Date recovery

- Date input handling now responds to the native `input` event.
- Invalid blank or overflowing date drafts are rejected without changing the forecast or persistence state.
- The date control restores the last valid value after validation.
- Added an `afterNextRender` write only for invalid date recovery, preserving focus and avoiding a focus movement.

### Test and type-safety fixes

- Added the missing component-level scenario focus test.
- Added computed-style contrast tests.
- Updated stale E2E selectors and assertions to match actual native semantics.
- Added a narrow type-safe cast in the untracked chart disclosure directive so the existing test suite compiles.
- Added a Custom Plan note to [README.md](README.md).

## Files changed for Phase 17.1

### Application and accessibility

- `src/app/features/delivery-simulator/application/scenario.facade.ts`
- `src/app/features/delivery-simulator/application/scenario.store.ts`
- `src/app/features/delivery-simulator/components/chart-data-disclosure-label.directive.ts`
- `src/app/features/delivery-simulator/components/scenario-comparison/scenario-comparison.component.html`
- `src/app/features/delivery-simulator/components/scenario-comparison/scenario-comparison.component.ts`
- `src/app/features/delivery-simulator/components/scenario-controls/scenario-controls.component.html`
- `src/app/features/delivery-simulator/components/scenario-controls/scenario-controls.component.ts`
- `src/app/features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page.html`
- `src/app/features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page.scss`

### Tests

- `src/app/features/delivery-simulator/accessibility-contrast.spec.ts`
- `src/app/features/delivery-simulator/application/scenario.store.spec.ts`
- `src/app/features/delivery-simulator/components/scenario-comparison/scenario-comparison.component.spec.ts`
- `src/app/features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page.spec.ts`
- `e2e/scenario-simulator.spec.ts`

### Documentation

- `README.md`
- `PHASE-17-1-TARGETED-COMPLETION-AND-ACCESSIBILITY-VERIFICATION-REPORT.md`

The original 35 modified and 29 untracked paths were preserved. The two new Phase 17.1 test files are additional untracked files; the existing four `~` backup files were not modified or deleted.

## Contrast measurements

The automated test computes WCAG relative luminance from actual rendered CSS colors. The tested minimum is 4.5:1 for normal text and 3:1 for large text, graphical objects, and applicable UI boundaries.

| Surface/pair | Measured ratio | Requirement | Result |
|---|---:|---:|---|
| Ink text / white | 14.38:1 | 4.5:1 | Pass |
| Muted text / white | 5.92:1 | 4.5:1 | Pass |
| Muted text / page | 5.46:1 | 4.5:1 | Pass |
| Accent text / white | 6.43:1 | 4.5:1 | Pass |
| Accent text / soft button background | 5.85:1 | 4.5:1 | Pass |
| Accent text / page | 5.93:1 | 4.5:1 | Pass |
| Primary button white / accent | 6.43:1 | 4.5:1 | Pass |
| Error text / white | 9.02:1 | 4.5:1 | Pass |
| Storage alert text / alert background | 5.94:1 | 4.5:1 | Pass |
| Delete text / delete background | 5.28:1 | 4.5:1 | Pass |
| Table text / white | 5.73:1 | 4.5:1 | Pass |
| Control/panel border / white | 3.63:1 | 3:1 | Pass |
| Focus indicator / white | 6.43:1 | 3:1 | Pass |
| Status dot / white | 3.72:1 | 3:1 | Pass |
| Status dot / page | 3.43:1 | 3:1 | Pass |
| Chart blue icon / icon background | 3.98:1 | 3:1 | Pass |
| Chart gold icon / icon background | 3.20:1 | 3:1 | Pass |
| Chart green icon / icon background | 3.45:1 | 3:1 | Pass |
| Hero kicker / darkest gradient stop | 8.68:1 | 4.5:1 | Pass |
| Hero description / darkest gradient stop | 9.83:1 | 4.5:1 | Pass |
| Hero heading accent / darkest gradient stop | 8.03:1 | 3:1 | Pass |
| Hero art label / darkest gradient stop | 9.67:1 | 4.5:1 | Pass |

The accent card border was not treated as a required UI-component boundary; it is decorative grouping, and the card content remains identifiable without it.

## Focus-management test results

| Scenario | Result |
|---|---|
| Delete a middle scenario | Focus moves to the next scenario. |
| Delete the final scenario | Focus moves to the immediately preceding scenario. |
| Delete the only scenario | Focus moves to the scenario-name field. |
| Delete an unknown scenario | Focus remains unchanged. |
| Preset/reset/save/load/rename/compare/export | No additional focus movement is implemented; these operations preserve the user's current focus unless their own controls are naturally activated. |

## Live-region test results

| Behavior | Result |
|---|---|
| Preset selection | Announced. |
| Reset | Announced. |
| Save | Announced. |
| Load | Announced. |
| Rename | Announced. |
| Delete | Announced. |
| Compare selection | Announced. |
| Export | Announced. |
| KPI updates | Atomic polite live region remains present. |
| Identical consecutive messages | Announcement identity increments and the child node is replaced; no timer is used. |

## Regression coverage

| Requirement | Unit/component | E2E | Result |
|---|---|---|---|
| Five scenario presets | Passed | Passed | Complete |
| Date overflow | Passed | Passed | Complete |
| Blank-date validation | Passed | Passed | Complete |
| Timezone-safe date handling | Existing tests passed | Passed across UTC, Asia/Kolkata, and America/Los_Angeles | Complete |
| Live-region announcements | Passed | Passed | Complete |
| Scenario deletion focus | Added component tests | Existing delete flow passed | Complete |
| Contrast requirements | Added computed-style tests | Browser rendering exercised | Complete for supported light theme |
| Custom Plan behavior | Added store/component tests | Added browser test | Complete |

## Validation results

All commands ran with Node.js `v22.23.5` and npm `10.9.9`.

| Check | Exact command | Result |
|---|---|---|
| Dependency tree | `npm ls` | **Pass**; no invalid or missing dependencies |
| Unit/component tests | `npm test -- --watch=false --browsers=ChromeHeadless` | **40/40 passed** |
| Playwright E2E | `npm run e2e` | **9/9 passed** |
| Production build | `npm run build` | **Pass**; initial 259.44 kB raw / 75.39 kB estimated transfer; dashboard 271.73 kB raw / 77.58 kB estimated transfer |
| Diff check | `git diff --check` | **Pass**; only existing LF-to-CRLF working-copy warnings |
| Gitleaks | `gitleaks git --redact --no-banner --exit-code 1 .` | **Pass**; Gitleaks 8.30.1, 2 commits scanned, no leaks |
| Production audit | `npm audit --omit=dev` | **Fail, exit 1**; 7 vulnerabilities (4 high, 3 moderate) |

The audit recommends `npm audit fix --force`, which would install Angular 22.3.3 and is incompatible with the required Angular 19 baseline. No fix or suppression was applied.

## Outstanding limitations

- No manual screen-reader test was performed. The live-region strategy is automated and browser-tested, but actual announcement behavior depends on the user's assistive technology.
- No complete manual WCAG 2.2 AA audit, manual visual review, zoom/text-resize review, touch-target review, or assistive-technology study was performed.
- Contrast automation covers the Phase 17 affected surfaces in the supported light theme. It does not establish conformance for untested third-party/browser-native rendering states.
- The Angular 19 production audit remains unresolved.
- The existing four `~` backup files remain present with unknown origin; no attempt was made to infer or remove them.

## Recommendations

### Functional acceptance

Accept the Phase 17.1 implementation for the requested scope. The implemented behavior is covered by passing unit/component and browser tests.

### Engineering quality

Approve the implementation with the following follow-ups:

1. Conduct a manual screen-reader verification of repeated announcements and deletion focus.
2. Perform manual zoom, text-resize, touch-target, and visual review.
3. Keep the contrast test alongside future style changes.
4. Preserve the existing backup files until their origin is separately resolved.

### Production release

**NO-GO.** Keep Angular 19 unchanged as requested and do not suppress the audit. Production release requires a separately authorized, validated Angular upgrade or a patched Angular 19 release that clears the production security gate.
