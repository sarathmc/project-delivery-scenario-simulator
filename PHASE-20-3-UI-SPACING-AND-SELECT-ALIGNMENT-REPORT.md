# Phase 20.3 — UI Spacing and Select Alignment

**Date:** 2026-12-11  
**Framework:** Angular 19.2.25  
**Environment:** Node.js v22.23.5; npm 10.9.9; Chrome 157

## Summary

Fixed the two reported UI defects without changing application behavior:

- Established a shared 20 px dashboard spacing token for adjacent panels and chart cards.
- Replaced the browser-native select indicator with a centered CSS chevron and reserved 48 px of text clearance.

No calculation, preset, persistence, export, accessibility attribute, or keyboard behavior changed.

## Root causes

### Dashboard card spacing

The dashboard used unrelated spacing values:

- Workspace grid: `1.1rem`
- Controls column: `.9rem`
- Chart grid: `1rem`
- Saved scenarios: no top margin

The assumptions panel and saved-scenarios panel therefore touched at 0 px, while chart cards were separated by only 16 px.

### Select alignment

The Phase 20.3 end padding was insufficient because browser-native select indicators control their own position. Increasing padding alone did not move the Chrome indicator inward.

The shared select rule now removes the native indicator via `appearance: none` and renders a CSS chevron in the control background. The `<select>` remains native and retains option selection, keyboard navigation, and accessibility semantics.

## Files modified

- `src/app/features/delivery-simulator/pages/simulator-dashboard/simulator-dashboard.page.scss`
- `src/app/features/delivery-simulator/components/forecast-visualizations/forecast-visualizations.component.scss`
- `src/app/features/delivery-simulator/components/scenario-controls/scenario-controls.component.scss`
- `e2e/scenario-simulator.spec.ts`

No application source, test logic, dependency, manifest, lockfile, or configuration outside the listed files was changed.

## Exact CSS changes

### Shared dashboard spacing

Added a reusable custom property:

```scss
--dashboard-gap: 1.25rem;
```

Applied it to:

```scss
.workspace-grid {
  gap: var(--dashboard-gap);
  margin-top: var(--dashboard-gap);
}

.controls-column {
  gap: var(--dashboard-gap);
}

.dashboard-shell > app-scenario-comparison {
  display: block;
  margin-top: var(--dashboard-gap);
}
```

The chart grid consumes the inherited value:

```scss
.visual-grid {
  gap: var(--dashboard-gap, 1.25rem);
}
```

This produces a consistent 20 px gap without changing card widths or responsive column structure.

### Select alignment

Added:

```scss
appearance: none;
padding-inline-end: 3rem;
background-image:
  linear-gradient(45deg, transparent 50%, var(--color-ink) 50%),
  linear-gradient(135deg, var(--color-ink) 50%, transparent 50%);
background-position:
  calc(100% - 1.35rem) 50%,
  calc(100% - 1.05rem) 50%;
background-repeat: no-repeat;
background-size: .3rem .3rem, .3rem .3rem;
```

The chevron is vertically centered and sits 16.8–21.6 px from the right border in Chrome. The 48 px inline-end padding prevents selected text from overlapping the indicator. The existing width, height, border, radius, focus outline, keyboard behavior, and accessibility attributes are unchanged.

## Regression coverage

The existing responsive E2E test now asserts:

- Chart grid gap is at least 20 px.
- Controls-column gap is at least 20 px.
- Saved-scenarios top margin is at least 20 px.
- Select inline-end padding is at least 48 px.
- No document-width overflow.
- No overlapping checked layout groups.
- No zero-size controls.

The checks run at 375 px, 768 px, and 1280 px.

## Validation results

### Unit/component tests

Command:

```text
npm test -- --watch=false --browsers=ChromeHeadless
```

Result:

- 44/44 passed
- 0 failed
- 0 skipped
- Exit 0

### Playwright E2E

Command:

```text
npm run e2e
```

Result:

- 9/9 passed
- 0 failed
- 0 skipped
- Exit 0

### Production build

Command:

```text
npm run build
```

Result:

- Exit 0
- No build warnings
- No budget violations
- Initial bundle: 259.44 kB raw / 75.37 kB estimated transfer
- Lazy dashboard chunk: 272.07 kB raw / 77.68 kB estimated transfer

### Git validation

Command:

```text
git diff --check
```

Result:

- Exit 0
- Only existing LF-to-CRLF working-copy warnings
- No whitespace errors

## Browser verification

Actual Chrome 157 inspection was performed at:

- 375 px
- 768 px
- 1280 px

Measured results:

| Viewport | Card/control/section gap | Select end padding | Document overflow |
|---|---:|---:|---|
| 375 px | 20 px | 48 px | None |
| 768 px | 20 px | 48 px | None |
| 1280 px | 20 px | 48 px | None |

The integrated browser screenshot confirmed the custom chevron has clear right-side clearance and the controls retain their existing height and width. Chrome computed the chevron background positions at `calc(100% - 21.6px)` and `calc(100% - 16.8px)`, placing the rendered chevron approximately 16.8–21.6 px from the border.

Keyboard Arrow Down selection and the 3 px visible focus outline were verified at 375 px, 768 px, and 1280 px.

## Remaining limitations

- No physical touch-device test was performed.
- No actual 200% or 400% browser zoom test was performed.
- No assistive-technology session was performed.
- The change does not alter the existing production security gate or unresolved Angular findings.
