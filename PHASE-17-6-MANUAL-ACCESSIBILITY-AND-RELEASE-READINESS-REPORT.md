# Phase 17.6 — Manual Accessibility and Release Readiness

**Date:** 2026-12-11  
**Repository:** `main`, tracking `origin/main`  
**Application:** Project Delivery Scenario Simulator  
**Framework:** Angular 19.2.25

## Executive summary

Phase 17.6 reviewed the Phase 17.5 report and performed the available browser-level manual-equivalent checks.

Results:

- Existing keyboard navigation and focus behavior: **PASS**
- Touch-target spacing exception: **PASS**
- 320 px, 375 px, 640 px, and 1280 px responsive layouts: **PASS**
- 200%/400% reflow-equivalent viewport checks: **PASS**
- Actual 200% browser zoom: **NOT VERIFIED**
- Actual 400% browser zoom and reflow: **NOT VERIFIED**
- Text-only resizing: **NOT VERIFIED**
- NVDA: **NOT VERIFIED** — unavailable
- JAWS: **NOT VERIFIED** — unavailable
- VoiceOver: **NOT VERIFIED** — unavailable
- Windows Narrator: **NOT VERIFIED** — available, but no auditable speech evidence was obtainable
- Production security: **NO-GO**
- Overall release readiness: **CONDITIONAL**

No application source, test, style, dependency, package manifest, lockfile, Git state, or repository setting was modified.

## Environment and evidence

### Environment

- Operating system: Windows
- Browser: Google Chrome 157
- Application URL: `http://127.0.0.1:4200/`
- Browser evidence: integrated browser accessibility snapshot and screenshots
- Automated browser evidence: Playwright/Chrome headless
- Screen readers checked for availability:
  - NVDA: unavailable
  - JAWS: unavailable
  - VoiceOver: unavailable
  - Windows Narrator: available, but not suitable for auditable pass evidence

### Repository preservation

Before and after this audit:

- Modified files: 35
- Untracked files: 35
- Staged files: 0
- Deleted files: 0
- Existing `~` backup files preserved
- `git diff --check`: no whitespace errors
- `package.json` and `package-lock.json`: unchanged

The only newly created file for this phase is this report.

## Screen-reader accessibility

### NVDA

- **Environment/tool:** Not installed.
- **Exact test performed:** Availability check only; no screen-reader session was run.
- **Expected behavior:** Labels, descriptions, validation errors, chart tables, live-region changes, and focus changes should be announced in a meaningful order.
- **Actual result:** Not available.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** Environment command returned no NVDA executable.
- **Defects/impact:** No defect can be claimed without actual speech evidence. Accessibility remains incomplete for assistive-technology verification.

### JAWS

- **Environment/tool:** Not installed.
- **Exact test performed:** Availability check only.
- **Expected behavior:** Equivalent accessible names, descriptions, tables, validation, and announcements should be exposed.
- **Actual result:** Not available.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** Environment command returned no JAWS executable.
- **Defects/impact:** No defect can be claimed; manual verification remains required.

### VoiceOver

- **Environment/tool:** Not available on Windows.
- **Exact test performed:** Platform capability check; no VoiceOver session was run.
- **Expected behavior:** Equivalent accessible names, descriptions, tables, validation, and announcements should be exposed.
- **Actual result:** Not available.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** Windows environment does not provide VoiceOver.
- **Defects/impact:** No defect can be claimed; macOS/iOS verification remains required.

### Windows Narrator

- **Environment/tool:** `C:\Windows\system32\Narrator.exe`
- **Exact test performed:** Availability check only; Narrator was not started because the session cannot capture or objectively verify spoken output.
- **Expected behavior:** Accessible names, descriptions, validation, and live-region updates should be spoken.
- **Actual result:** Available but no auditable evidence was obtained.
- **Verdict:** **NOT VERIFIED**
- **Defects/impact:** Narrator availability does not establish WCAG conformance without a recorded/manual speech review.

### Source-supported accessibility evidence

The following source evidence is available but does not replace assistive-technology testing:

- Controls have accessible names.
- Charts have accessible names and descriptions.
- Chart tables have captions and row/column headers.
- Date validation uses `role="alert"` and `aria-describedby`.
- KPI updates use `aria-live="polite"` and `aria-atomic="true"`.
- Scenario operations use a polite status region.
- Repeated identical announcements use an incrementing identity.

## Keyboard navigation and focus

### Forward Tab traversal

- **Environment/tool:** Chrome 157, Playwright/Chrome automation.
- **Exact test performed:** Tab through all visible controls and disclosures.
- **Expected behavior:** Each interactive element receives focus in a logical order with a visible focus indicator.
- **Actual result:** All controls and disclosures were reached in logical order. Each interactive element displayed a 3 px solid outline.
- **Verdict:** **PASS**
- **Evidence:** Forward sequence began at the brand link, continued through reset, five sliders, sprint duration, date input, overtime checkbox, preset select, assumptions disclosure, four chart disclosures, JSON export, and scenario-name field, then wrapped.
- **Defects/impact:** None reproduced.

### Reverse Tab traversal

- **Environment/tool:** Chrome 157, Playwright/Chrome automation.
- **Exact test performed:** Shift+Tab through the same controls.
- **Expected behavior:** Reverse traversal should follow the same logical order without losing focus.
- **Actual result:** Reverse traversal returned through the controls in reverse order.
- **Verdict:** **PASS**
- **Evidence:** The sequence reversed from scenario-name field to JSON export, chart disclosures, assumptions, preset, controls, and brand link.
- **Defects/impact:** None reproduced.

### Keyboard operation

- **Environment/tool:** Chrome 157 and existing Playwright E2E.
- **Exact test performed:** Enter activation of chart disclosures; existing scenario CRUD and control interactions.
- **Expected behavior:** Native controls and disclosures should operate without a pointer.
- **Actual result:** Chart disclosure activation worked with Enter. Existing E2E covers scenario operations and keyboard-visible focus.
- **Verdict:** **PASS**
- **Evidence:** Existing E2E passed 9/9.
- **Defects/impact:** No reproduced keyboard defect.

### Deletion focus restoration

- **Environment/tool:** Component tests and Playwright.
- **Exact test performed:** Delete middle, final, and only scenarios; delete unknown ID.
- **Expected behavior:** Focus should move to the next scenario, previous scenario, name field, or remain unchanged for an unknown ID.
- **Actual result:** Existing component and browser tests verify the expected behavior.
- **Verdict:** **PASS**
- **Evidence:** Component test suite passed 44/44; E2E deletion flow passed.
- **Defects/impact:** None reproduced.

## Browser zoom and reflow

### 200% browser zoom

- **Environment/tool:** Integrated Chrome browser and headless Chrome probe.
- **Exact test performed:** Browser zoom shortcut was issued; layout dimensions were inspected.
- **Expected behavior:** At 200%, content should reflow without two-dimensional scrolling or clipped controls.
- **Actual result:** The integrated browser did not expose a measurable zoom level, and headless Chrome shortcuts did not change `innerWidth` or device pixel ratio.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** No trustworthy zoom-level signal was available.
- **Defects/impact:** No defect can be claimed; manual browser testing is required.

### 400% browser zoom and reflow

- **Environment/tool:** Integrated Chrome browser and headless Chrome probe.
- **Exact test performed:** Browser zoom shortcut was issued; layout dimensions were inspected.
- **Expected behavior:** At 400%, content should reflow to one column with no horizontal page scrolling.
- **Actual result:** No measurable zoom-level change was available.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** Browser zoom shortcut did not alter measured viewport dimensions.
- **Defects/impact:** No defect can be claimed; manual browser testing is required.

### Reflow-equivalent viewport checks

- **Environment/tool:** Chrome 157, Playwright.
- **Exact test performed:** Evaluate 1280 px layout at effective CSS widths of 640 px and 320 px.
- **Expected behavior:** No unintended horizontal page scrolling or clipped controls.
- **Actual result:** Document width matched viewport width at both widths.
- **Verdict:** **PASS** for reflow-equivalent checks only.
- **Evidence:** 640 px: document width 640 px; 320 px: document width 320 px.
- **Defects/impact:** This does not replace actual browser zoom.

### 320 px and 375 px viewports

- **Environment/tool:** Chrome 157, Playwright.
- **Exact test performed:** Render at 320 px and 375 px; inspect document width, overflow, overlap, and zero-size controls.
- **Expected behavior:** Content should fit without page-level horizontal scrolling or overlap.
- **Actual result:** Document width matched each viewport; no overlap or zero-size controls were found.
- **Verdict:** **PASS**
- **Evidence:** 320 px and 375 px measurements.
- **Defects/impact:** None reproduced.

## Text-only resizing

- **Environment/tool:** Chrome on Windows; no Firefox text-only zoom mode available.
- **Exact test performed:** Availability check only.
- **Expected behavior:** Text should resize without clipping, overlap, or loss of control functionality.
- **Actual result:** No available browser mode provided auditable text-only resizing.
- **Verdict:** **NOT VERIFIED**
- **Evidence:** Chrome/Edge do not expose a reliable text-only zoom control in this environment; Firefox is unavailable.
- **Defects/impact:** No defect can be claimed; manual testing is required.

## Touch targets and spacing exception

- **Environment/tool:** Chrome 157 at 375 px viewport.
- **Exact test performed:** Measure all enabled interactive targets and nearest center-to-center distances.
- **Expected behavior:** Targets should be at least 24×24 CSS pixels, or have sufficient spacing where the target-size exception applies.
- **Actual result:** 18 enabled targets were measured. Range inputs were 16 px high, the overtime checkbox was 21.6 px high, and chart disclosures were 17 px high. Every undersized target had at least 24 px center-to-center spacing from every other target.
- **Verdict:** **PASS** for the WCAG 2.2 target-size spacing exception.
- **Evidence:** 375 px bounding-box measurement and nearest-target-distance calculation.
- **Defects/impact:** No WCAG target-size defect was reproduced. Physical touch ergonomics remain unverified.

## Reduced motion

- **Environment/tool:** Chrome 157 with `prefers-reduced-motion: reduce`.
- **Exact test performed:** Read media-query state and computed animation/transition durations.
- **Expected behavior:** Motion should be substantially reduced or disabled.
- **Actual result:** Preference was true; transition and animation durations were `0.00001s`.
- **Verdict:** **PASS**
- **Evidence:** Browser-computed values.
- **Defects/impact:** None reproduced.

## Manual test instructions for unavailable checks

### Screen reader

1. Install or enable NVDA, JAWS, or VoiceOver in an authorized test environment.
2. Start the application and use the screen reader in browse mode.
3. Verify the page title, headings, landmarks, control labels, and reading order.
4. Tab through every control and confirm focus announcements.
5. Activate each chart disclosure and verify the chart name, description, table caption, headers, and data.
6. Enter a blank date and verify the alert is announced and associated with the date control.
7. Apply each preset and verify the status announcement and updated KPI content.
8. Save, load, rename, delete, compare, and export scenarios and verify operation announcements.
9. Repeat an identical preset selection and verify the second announcement is communicated.
10. Record the screen reader, version, browser, operating system, and any observed issue.

### Browser zoom

1. Open the application in Chrome or Edge.
2. Set zoom to 200% using the browser menu or Ctrl/Cmd + plus.
3. Verify no horizontal page scrolling, clipped controls, or overlapping content.
4. Complete keyboard navigation and all primary interactions.
5. Set zoom to 400%.
6. Verify reflow to a single-column layout, readable text, usable controls, and no loss of functionality.
7. Capture screenshots at 200% and 400%, and record browser/version and viewport dimensions.

### Text-only resizing

1. Use Firefox or another browser that supports text-only zoom.
2. Set text-only zoom to 200%.
3. Verify text remains readable and controls are not clipped or overlapped.
4. Verify all interactions remain usable.
5. Capture screenshots and record browser/version.

### Physical touch targets

1. Use a touch-enabled device or emulator.
2. Exercise every control with a finger.
3. Verify targets are easy to activate without accidental adjacent activation.
4. Confirm the spacing exception remains effective in the actual touch layout.
5. Record device, OS, browser, viewport, and any failures.

## Defects and remediation

No genuine accessibility defect was demonstrated in the available checks.

No application source change is proposed or authorized.

## Updated accessibility matrix

| Requirement | Verdict | Evidence |
|---|---|---|
| Text contrast | PASS | Measured ratios meet applicable thresholds |
| Non-text/chart contrast | PASS | Dataset, boundary, and line/fill ratios meet 3:1 |
| Keyboard navigation | PASS | Forward/reverse traversal and visible focus |
| Focus restoration | PASS | Component and E2E tests |
| Screen-reader accessibility | NOT VERIFIED | NVDA, JAWS, VoiceOver unavailable |
| 200% browser zoom | NOT VERIFIED | Browser tool did not expose measurable zoom state |
| 400% browser zoom/reflow | NOT VERIFIED | Browser tool did not expose measurable zoom state |
| Reflow-equivalent widths | PASS | 640 px and 320 px no horizontal page overflow |
| Text-only resizing | NOT VERIFIED | No suitable browser available |
| Touch-target spacing | PASS | 24 px center-to-center exception verified |
| Reduced motion | PASS | Computed durations reduced |
| 320/375 px layouts | PASS | No overflow, overlap, or zero-size controls |

## Release readiness

**Accessibility release status:** **CONDITIONAL**.

The available automated and browser evidence closes the chart contrast, keyboard, responsive reflow, and target-spacing gaps. Actual assistive-technology, browser-zoom, and text-only resizing verification remains outstanding.

**Production security status:** **NO-GO** because seven unresolved Angular production vulnerabilities remain.

**Overall release recommendation:** Do not release to production until:

1. An authorized security remediation clears the Angular production audit gate.
2. Actual NVDA/JAWS/VoiceOver testing is completed where available.
3. Actual 200% and 400% browser zoom plus text-only resizing are completed.
4. A final manual visual/touch-device review is recorded.
