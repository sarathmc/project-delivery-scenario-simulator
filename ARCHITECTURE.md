# Architecture

## Runtime and dependency direction

The app is an Angular 19 standalone application with a lazy-loaded simulator route. The feature keeps presentation, orchestration, domain rules, and browser data access together while maintaining one-way dependencies:

```mermaid
graph LR
  UI[Dashboard and components] --> APP[Scenario facade and signal store]
  APP --> DOMAIN[Pure domain calculators and validators]
  APP --> DATA[Scenario repository and export service]
  DATA --> BROWSER[Local storage and browser download APIs]
  UI --> CHARTS[Lazy Chart.js visualization component]
```

Presentation components emit user intent and render typed state; they do not own forecast formulas. The store validates input updates and exposes signals/computed forecasts. Domain functions do not depend on Angular, Chart.js, or browser APIs. Repository and export services isolate persistence and downloads.

## Source boundaries

```text
src/app/
  app.config.ts
  app.routes.ts
  app.component.ts
  features/delivery-simulator/
    pages/simulator-dashboard/
    components/
      scenario-controls/
      kpi-summary/
      forecast-visualizations/
      explanation-panel/
      assumptions-panel/
      scenario-comparison/
    application/
      scenario.facade.ts
      scenario.store.ts
    domain/
      models/
      calculators/
      validators/
    data-access/
      scenario.repository.ts
      storage.adapter.ts
      export.service.ts
```

Angular routing loads the dashboard component lazily. Chart.js is tree-shaken to the chart controllers and plugins used by the feature; chart registration lives with the lazy visualization component so it does not inflate the initial app shell.

## State and infrastructure

- The store owns editable input signals, the captured default-plan baseline, derived forecasts, selected saved-scenario IDs, and a recoverable storage warning.
- The facade exposes commands and read-only state to the page.
- Current inputs and named snapshots are stored in `localStorage`; restore validates shapes and values before use.
- Current JSON and selected-scenario CSV exports are serialized in the data-access layer and downloaded through native browser APIs.
- There is no backend, authentication, synchronization, or cross-device persistence.