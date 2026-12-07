# Testing and Quality Checks

## Unit and component coverage

Run `npm test -- --watch=false --browsers=ChromeHeadless`. Jasmine/Karma tests cover workload scope adjustment, overtime capacity, sprint ceiling, date boundaries and validation, buffer/utilization, input-to-KPI reactivity, reset, persistence/restore validation, saved-scenario CRUD and comparison, storage failure feedback, and JSON/CSV serialization.

## Browser tests

Run `npm run e2e`. Playwright uses the installed Chrome channel and starts the Angular development server. Browser flows cover forecast control changes, overtime, scenario save/compare/rename/delete, reload restoration, JSON and CSV downloads, keyboard labels/chart alternatives, reduced-motion preference, and 375px/768px/1280px viewport overflow.

## Accessibility and release validation

Controls have accessible names, charts have labels plus adjacent textual summaries, comparison data uses a semantic table, focus indicators are visible, and reduced-motion preferences are respected. These checks are not a formal WCAG 2.2 AA audit; contrast and assistive-technology testing should be reviewed before a production accessibility claim.

Run `npm run build` for the strict production build and configured bundle-budget gates. Keep calculation behavior real in tests that validate forecasts; mock only boundaries when testing failure behavior. Report results only for commands actually executed.