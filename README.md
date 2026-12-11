# Project Delivery Scenario Simulator

A browser-only planning tool for exploring how scope, team capacity, sprint length, blockers, and an explicit overtime assumption affect project delivery timelines. Forecasts update as inputs change; the app stores the current plan and named scenarios in this browser only.

## Features

- Scenario inputs with reset-to-default behavior and immediate KPI updates.
- Baseline/revised completion, workload, sprint, buffer, and capacity-utilization metrics.
- Chart.js visualizations with adjacent textual summaries and expandable data tables.
- Locally saved named scenarios with load, rename, delete, side-by-side comparison, and CSV export.
- JSON export of the current scenario and local restoration of the most recently edited inputs.
- Recoverable warnings when browser storage is unavailable or stored data is malformed.
- Five built-in scenario presets for the documented baseline, increased scope, a smaller team at unchanged total-team velocity, added blockers, and overtime assumptions.
- A Custom Plan option that clears the active preset indicator without resetting or changing the current inputs.

Estimates are deterministic planning-model results, not delivery guarantees. Read [CALCULATION-ASSUMPTIONS.md](CALCULATION-ASSUMPTIONS.md) before relying on forecast interpretation.

## Release security note

The current Angular 19.2.25 packages are the latest published in the Angular 19.2 line, but `npm audit --omit=dev` reports 7 production advisories (3 moderate and 4 high). npm's suggested automatic fix moves to Angular 22, which is a breaking change and has not been applied because this project is specified for Angular 19. Do not treat this build as production-ready until the Angular version/security requirement is explicitly updated or a patched Angular 19 release becomes available.

## Requirements and setup

Use a Node.js release supported by Angular 19 (recommended: Node 22 LTS) and npm. Install packages and start the development server:

```bash
npm install
npm start
```

Open `http://localhost:4200/`. The simulator uses no backend or account service; data remains in local browser storage.

## Quality checks

```bash
npm test -- --watch=false --browsers=ChromeHeadless
npm run e2e
npm run build
```

Playwright uses the installed Google Chrome channel. See [TESTING.md](TESTING.md) for coverage and accessibility notes.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — feature boundaries and dependency direction.
- [DOMAIN-MODEL.md](DOMAIN-MODEL.md) — typed contracts and state ownership.
- [CALCULATION-ASSUMPTIONS.md](CALCULATION-ASSUMPTIONS.md) — formulas, dates, and limitations.
- [TESTING.md](TESTING.md) — unit, integration, and browser validation.
- [DEVELOPMENT-GUIDE.md](DEVELOPMENT-GUIDE.md) — local workflow and implementation conventions.
