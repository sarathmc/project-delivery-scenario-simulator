# Security Review — Phase 5

**Review date:** 2026-12-06  
**Scope:** Production dependency graph (`npm audit --omit=dev`) and application security surfaces reviewed in the delivery simulator.  
**Disposition:** **NO-GO** for release. No Angular dependency was changed.

## Production dependency audit

The audit completed with exit code 1: **7 vulnerable package records (4 high, 3 moderate; 0 critical)**. All seven records are direct Angular dependencies installed at `19.2.25` and affected through `<=19.2.25`. The project also has `@angular/cdk@19.2.19`; it is not one of the seven affected records. The browser-only app does not configure Angular SSR or `HttpClient`, but that does not make the framework advisories resolved or justify suppressing them.

| Advisory | Severity | Affected package(s) / issue |
| --- | --- | --- |
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) | High | `@angular/common`: OOM denial of service through `formatDate`. |
| [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v) | High | `@angular/common`: weak `HttpTransferCache` key hashing can cause cross-request data leakage/state poisoning. |
| [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j) | High | `@angular/common`: `HttpTransferCache` key ambiguity can cause response reuse/state poisoning. |
| [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c) | Moderate | `@angular/common`: `HttpTransferCache` bypass information leak with `withRequestsMadeViaParent`. |
| [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr) | Moderate | `@angular/common`: XSRF token leakage from URL parsing discrepancy (incomplete fix for CVE-2025-66035). |
| [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5) | Moderate | `@angular/compiler`: two-way property binding sanitization bypass (XSS). |
| [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99) | High | `@angular/compiler`, `@angular/core`: XSS via event-handler attributes in Angular i18n. |
| [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg) | Moderate | `@angular/compiler`, `@angular/core`: sanitization bypass via directive host bindings on concrete host elements. |
| [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg) | High | `@angular/core`: client hydration DOM clobbering and response-cache poisoning. |
| [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3) | High | `@angular/router`: SSR denial of service via numeric URL matrix parameters. |
| [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7) | High | `@angular/router`: SSR denial of service via unmatched empty-path outlet route matching. |

The audit's affected package records and dependency paths are:

| Affected direct dependency | Audit path / associated advisory surface | npm's suggested target |
| --- | --- | --- |
| `@angular/common@19.2.25` | Direct; also required by forms, platform browser, platform browser dynamic, and router. | `22.3.2` (major) |
| `@angular/compiler@19.2.25` | Direct; required by platform browser dynamic. | `22.3.2` (major) |
| `@angular/core@19.2.25` | Direct; dependency of the Angular framework packages above. | `22.3.2` (major) |
| `@angular/forms@19.2.25` | Direct; inherits common/core/platform-browser findings. | `22.3.2` (major) |
| `@angular/platform-browser@19.2.25` | Direct; inherits common/core findings. | `22.3.2` (major) |
| `@angular/platform-browser-dynamic@19.2.25` | Direct; inherits common/compiler/core/platform-browser findings. | `20.0.7` (major) |
| `@angular/router@19.2.25` | Direct; inherits common/core/platform-browser findings and has two router SSR advisories. | `22.3.2` (major) |

The suggested targets are npm audit metadata, **not an approved or validated upgrade plan**. Every target is a SemVer major from Angular 19. The audit output's default force-fix path proposes Angular 22.3.2 and is not acceptable under this task's constraints.

## Remediation decision

Registry checks found `@angular/core@19.2.25` as the newest Angular 19 core release; queries for `19.2.26` and `19.2.27` returned 404. The production audit still marks `19.2.25` vulnerable, and no same-major patched version was available at review time. Therefore **there is no verified Angular 19-only dependency remediation**; overrides or audit suppressions would not fix the vulnerable code and are rejected.

Safest recommendation:

1. Keep the currently working Angular 19 tree intact; do not run `npm audit fix --force` or claim the audit is clean.
2. Block production release until an approved migration is completed and audited, or until a vendor-published patched Angular 19 release becomes available and is verified.
3. Before any major migration, obtain explicit approval for a staged, coordinated Angular framework/CLI/compiler/CDK/TypeScript update. Budget for Angular migrations and template/compiler changes; verify `ng2-charts` peer compatibility, regenerate the lockfile intentionally, then rerun unit, E2E, build, and audit gates. Do not mix this migration with unrelated feature work.

The audit `npm audit --omit=dev` remains a required CI gate and currently fails. This is intentional signal, not a suppression or a claim that the security issues were fixed.

## Application security surface review

- **Local persistence:** `ScenarioRepository` uses origin-scoped `localStorage`; it catches malformed JSON and validates current inputs and saved snapshot inputs before restoring. Treat all local values as untrusted and user-editable. Storage is not an integrity boundary and is not suitable for secrets. Current storage failures are reported in the UI. Snapshot timestamps and IDs are checked as strings but are not fully canonicalized; storage quota/size limits are not enforced.
- **JSON restore:** `loadCurrent` checks shape, the expected key count, overtime boolean, and domain validation; `loadScenarios` filters invalid records. These checks protect against accidental/corrupt data, not malicious same-origin script execution. Continue validating on every restore and keep rendering user names through Angular interpolation rather than HTML injection APIs.
- **CSV export:** CSV quoting and embedded quote escaping were present, but a reproduced spreadsheet formula-injection gap allowed names beginning with `=`, `+`, `-`, or `@` (including leading whitespace/control characters) to remain active. `csvCell` now prefixes those cells with an apostrophe before CSV quoting; a regression test verifies the mitigation. This is an application-level export safeguard, not a substitute for dependency remediation.
- **Scenario comparison:** Selected saved snapshots are recalculated through the domain calculator, and the UI limits selection to four; rows are rendered using Angular interpolation. Keep comparison inputs subject to the same restore validation. IDs/names are user-controlled display data and should never be inserted as trusted HTML.
- **Charts/accessibility:** Canvases have accessible labels and adjacent visible text summaries, and scenario comparisons use a semantic table. The chart summaries are not complete tabular equivalents of every plotted point; no automated WCAG/axe audit or screen-reader usability session was run. Add equivalent chart data tables or accessible textual datasets before claiming WCAG conformance.
- **Angular advisory exposure:** The app currently uses ordinary Angular templates and does not appear to use SSR, Angular i18n, or `HttpClient` transfer cache. Some audited findings are therefore not exercised by observed app features, but common/compiler/core/router advisories remain unresolved at framework level. Do not treat this observation as a risk acceptance.

## Runtime and CI

Angular 19.2's supported Node lines include `^18.19.1`, `^20.11.1`, and `>=22.0.0`; Node 26 used for earlier verification is outside the Angular 19 support matrix. `.nvmrc`, the package `engines` constraint, and `.github/workflows/ci.yml` now select Node 22. This environment's preinstalled Node is still `v26.13.1`, but the release commands below were explicitly run with Node `v22.23.5` from the npm Node package. The GitHub Actions workflow itself has not been run in this session; its production audit step is expected to fail until the dependency blocker is resolved.

## Verification on Node 22.23.5

- `npm test -- --watch=false --browsers=ChromeHeadless` — 21 passed.
- `npm run e2e` — 4 passed.
- `npm run build` — passed; initial chunk 249.06 kB raw / 72.59 kB estimated transfer.
- `npm audit --omit=dev` — failed as expected: 7 vulnerable direct package records (4 high, 3 moderate); only force-fix remediation offered, with a major Angular version change.