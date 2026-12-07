# Development Guide

## Local workflow

1. Install dependencies with `npm install` using a Node.js release supported by Angular 19 (recommended Node 22 LTS).
2. Start the app with `npm start` and open `http://localhost:4200/`.
3. Run focused unit/component checks with `npm test -- --watch=false --browsers=ChromeHeadless`.
4. Run Chrome browser journeys with `npm run e2e` (Google Chrome must be installed).
5. Verify the production bundle with `npm run build`.

## Implementation conventions

- Keep delivery formulas and validation in pure TypeScript under `features/delivery-simulator/domain/`.
- Add user commands and derived reactive state to `application/`; components receive typed inputs and emit intent.
- Keep browser storage/download logic in `data-access/`; always validate restored local data and show recoverable errors.
- Preserve the lazy route and feature-local dependencies. Register only the chart.js types used by the dashboard.
- Keep chart alternatives readable without canvas, use semantic controls/tables, and validate mobile layouts when changing styles.
- Do not add a backend or claim forecast certainty; update calculation documentation if assumptions change.

## Known release limitation

The Angular 19.2.25 production dependency tree has 7 `npm audit --omit=dev` advisories (3 moderate, 4 high). npm proposes Angular 22 as an automatic fix, which is outside the approved Angular 19 stack; resolve this with an explicitly approved framework upgrade or patched Angular 19 release before deployment. The local verification environment used Node 26, outside Angular 19's supported Node range; use a supported Node release (recommended Node 22 LTS) for normal development and CI.