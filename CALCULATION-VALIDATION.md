# Calculation Validation

## Model contract reviewed

Forecast calculations are pure TypeScript in `src/app/features/delivery-simulator/domain/calculators/delivery.calculator.ts`. Inputs are checked by `scenario.validator.ts` before forecast arithmetic. The model uses total-team sprint velocity (team size is descriptive and is not a multiplier), adds scope fraction to remaining work, applies the documented 1.10 overtime multiplier when enabled, rounds sprint count up, and adds blocker calendar days once to the total duration. Calendar dates are UTC date-only values; weekends and holidays are included.

For adjusted workload `W`, capacity `C`, sprint duration `S` weeks, and blocker days `B`:

- `adjustedWorkload = remainingWorkload × (1 + scopeIncreaseFraction)`
- `effectiveSprintCapacity = sprintVelocity × (overtimeEnabled ? 1.10 : 1)`
- `estimatedSprints = ceil(adjustedWorkload / effectiveSprintCapacity)`
- `durationDays = estimatedSprints × S × 7 + B`
- `completionDate = startDate + durationDays` (UTC date-only arithmetic)
- `utilization = adjustedWorkload / (estimatedSprints × effectiveSprintCapacity) × 100`
- `buffer = estimatedSprints × effectiveSprintCapacity - adjustedWorkload`

These are deterministic planning outputs, not delivery guarantees or statistical confidence measures.

## Defects reproduced and corrected

| Case | Reproduction / coverage | Correction |
| --- | --- | --- |
| Spreadsheet formula in scenario name | `export.service.spec.ts`: scenario name starts with `=HYPERLINK(...)`; test failed before fix because CSV quoting alone left the cell formula-active. | Formula-leading names (including optional leading whitespace/control characters) are apostrophe-prefixed before CSV quoting. Regression test passes. |
| Fractional values accepted for discrete controls | `scenario.validator.spec.ts`: `teamSize: 6.5`, `blockerDays: 0.5`, and `scopeIncreaseFraction: 0.105` were accepted. Fractional blocker days could be reported in duration while `Date.setUTCDate` truncated them for completion date. | Validator now requires whole numbers for team size, velocity, workload, and blocker days, and whole percentage-point scope values. Invalid stored inputs are rejected on restore through the same validator. |
| Forecast date outside four-digit ISO output range | `delivery.calculator.spec.ts`: a valid `9999-12-31` start date plus duration could return an expanded ISO year sliced into an invalid date string. | The calculator throws a typed `CompletionDateOutOfRangeError`; store validation maps it to an associated start-date message before state or persistence changes. Current and saved scenario restore/save paths also reject forecasts whose completion is unsupported. |

## Test evidence

The unit suite was run after these changes on Node `v22.23.5`:

- `npm test -- --watch=false --browsers=ChromeHeadless` — **21 passed** on Chrome Headless 157.
- The new CSV regression was observed failing before the export fix, then passing afterward.
- The new fractional-input and year-boundary regression tests were observed failing before the validation/calculator fixes, then passing afterward.

The application test evidence is on the standardized Node 22 major. The GitHub Actions workflow has not yet been observed running in CI.

## Remaining validation limits

- No separate property-based/randomized calculation tests were run.
- Date-only boundaries across leap day and month/year rollover have deterministic examples; timezone behavior was not tested across multiple host time zones.
- The year 9999 guard rejects a scenario whose forecast would exceed the supported four-digit date format and the UI now provides a start-date validation message; the upper safe date depends on selected forecast inputs.
- This review does not certify external audit/advisory findings as non-exploitable based on the client-side app's observed feature usage.
