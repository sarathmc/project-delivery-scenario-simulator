# Testing and Quality Checks

## Unit and component coverage

Run `npm test -- --watch=false --browsers=ChromeHeadless`. Jasmine/Karma tests cover workload scope adjustment, overtime capacity, sprint ceiling, date boundaries and validation, date-only UTC formatting, the five preset input/forecast expectations, buffer/utilization, input-to-KPI reactivity, reset, persistence/restore validation (including unsupported completion dates), saved-scenario CRUD and comparison, storage failure feedback, and JSON/CSV serialization.

## Browser tests

Run `npm run e2e`. Playwright uses the installed Chrome channel and starts the Angular development server. Browser flows cover forecast controls, all five presets and table updates, overtime, scenario save/load/compare/rename/delete announcements and focus restoration, reload restoration, JSON/CSV downloads, chart/table accessible names, keyboard Enter/Space disclosure, date-boundary validation, cross-time-zone date display, reduced motion, and viewport overflow at mobile, tablet, and desktop widths.

## Accessibility and release validation

Controls have accessible names, charts have programmatic titles/descriptions and expandable semantic data tables, comparison data uses a semantic table, scenario operations expose a polite status, focus indicators are visible, and reduced-motion preferences are respected. Programmatic checks do not constitute a formal WCAG 2.2 AA audit or manual screen-reader verification; rerun contrast and assistive-technology review before making a production accessibility claim.

Run `npm run build` for the strict production build and configured bundle-budget gates. Keep calculation behavior real in tests that validate forecasts; mock only boundaries when testing failure behavior. Report results only for commands actually executed.

## Continuous integration

`.github/workflows/ci.yml` runs on pushes, pull requests, and manual dispatch. It pins Node.js `22.23.5` and requires npm `10.9.9`, uses `npm ci`, verifies the dependency tree, runs unit tests, the production build, and Playwright against the configured Chrome channel. Separate production-audit and Gitleaks jobs run independently so their results remain visible even if functional checks fail. The audit is intentionally blocking; do not suppress advisories or use `npm audit fix` to make CI green. Gitleaks scans full Git history with redacted output using the pinned `8.30.1` release and a verified release checksum.

The workflow uses read-only repository permissions and full history only in the secret-scanning job. A CI run's result must be verified in GitHub Actions; local test results do not establish a remote workflow pass.
