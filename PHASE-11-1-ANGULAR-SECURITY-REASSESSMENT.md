# Phase 11.1 — Angular Production Security Reassessment

**Assessment date:** 2026-12-09  
**Conclusion: MIGRATION PLAN REQUIRES REVISION**  
**Scope:** Read-only lockfile audit, compatibility/advisory verification, and this new report only.

## Executive summary

A fresh `npm audit --omit=dev --json` against the existing lockfile exited `1`. It reports **7 vulnerable direct Angular package records: 4 high, 3 moderate, 0 low, 0 critical**, and **11 distinct GHSA advisories**. The seven records are `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, and `@angular/router`, all resolved at `19.2.25` (CDK is `19.2.19`). The vulnerabilities are Angular framework issues; no separate non-Angular production package finding appears in this audit.

The audit result is consistent with CI run `47920029787` in its seven-record count and severity distribution. Unlike the run’s printed log, this fresh audit includes both router advisories `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7`. The reason for that difference is not established: the CI used Node `22.23.5`/npm `10.9.9` on Dec 7, while this inspection used Node `26.13.1`/npm `11.20.0` on Dec 9; the log does not preserve the audit JSON response needed to isolate client-version, registry/advisory-data, or output behavior.

The dated Angular 20/21/22 package candidates remain published and their verified Node, TypeScript, RxJS, Zone.js, CLI/build, CDK, and chart-wrapper peer constraints intersect. However, **Angular 20 support ended 2026-11-28**. Angular’s current release policy requires an `ng update` target to be supported and the source to be no more than one major behind. Consequently, the existing plan’s 19→20→21→22 sequence is not currently an entirely policy-conforming supported migration path: 19→20 targets an unsupported release, while skipping directly from 19 to 21 violates the one-major rule. Do not start migration until this constraint is resolved and the runbook is revised/approved.

## Audit evidence and current dependency graph

Command executed: `npm audit --omit=dev --json` (using the existing `package-lock.json`; it exited `1`). The installed toolchain was Node `v26.13.1` and npm `11.20.0`. No install, remediation, manifest/lockfile edit, or Angular migration command was run. npm reported 18 production dependencies in the audit metadata.

| Audit record | Installed range/version | npm record severity | Direct/transitive graph evidence |
|---|---|---:|---|
| `@angular/common` | `<=19.2.25` / `19.2.25` | High | Direct; advisories `48r7`, `39pv`, `jhpw`, `p297`, `jfgx`; dependency effects include forms, platform-browser, platform-browser-dynamic, and router. |
| `@angular/compiler` | `<=19.2.25` / `19.2.25` | High | Direct; advisories `58w9`, `jj27`, `hh8m`; affects platform-browser-dynamic. |
| `@angular/core` | `<=19.2.25` / `19.2.25` | High | Direct; advisories `rgjc`, `jj27`, `hh8m`; affects common, forms, platform-browser, platform-browser-dynamic, and router. |
| `@angular/forms` | `<=19.2.25` / `19.2.25` | Moderate | Direct; inherits common/core/platform-browser dependency paths. |
| `@angular/platform-browser` | `<=19.2.25` / `19.2.25` | Moderate | Direct; inherits common/core findings and affects forms, platform-browser-dynamic, and router paths. |
| `@angular/platform-browser-dynamic` | `<=19.2.25` / `19.2.25` | Moderate | Direct; inherits common/compiler/core/platform-browser paths. |
| `@angular/router` | `<=19.2.25` / `19.2.25` | High | Direct; inherits common/core/platform-browser paths and has both router-specific advisories below. |

All seven records are direct manifest dependencies. npm’s `via`/`effects` relations show vulnerable Angular dependencies propagating through the direct package graph; the JSON contains no additional, separately named transitive-only vulnerable package record. npm’s suggested fixes are breaking-major suggestions (`22.3.2` for most records and `20.0.7` for platform-browser-dynamic); these are not a safe coordinated pin set and do not replace peer validation or a final audit.

## Advisory-by-advisory findings

For each advisory, the current lockfile’s affected Angular 19 range is `<=19.2.25`. The branch-specific ranges and first patched releases below are from the linked GitHub Advisory Database records and the prior captured advisory verification; they are thresholds, not recommended endpoint versions.

| GHSA / affected Angular package(s) | Issue | Affected ranges and first patched release by line |
|---|---|---|
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) — `@angular/common` | Date-format parsing resource exhaustion / DoS | 19: `<=19.2.25`; 20: `<20.3.25` → `20.3.25`; 21: `<21.2.17` → `21.2.17`; 22: `<22.0.1` → `22.0.1`. |
| [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v) — `@angular/common` | Weak transfer-cache key collision; cross-request data leakage/state poisoning | 19: `<=19.2.25`; 20: `<20.3.25` → `20.3.25`; 21: `<21.2.17` → `21.2.17`; 22: `<22.0.1` → `22.0.1`. |
| [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j) — `@angular/common` | Ambiguous transfer-cache keys; response reuse/state poisoning | 19: `<=19.2.25`; 20: `<20.3.27` → `20.3.27`; 21: `<21.2.19` → `21.2.19`; 22: `<22.0.2` → `22.0.2`. |
| [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c) — `@angular/common` | Transfer-cache bypass/information leak with `withRequestsMadeViaParent` | 19: `<=19.2.25`; 20: `<20.3.28` → `20.3.28`; 21: `<21.2.20` → `21.2.20`; 22: `<22.1.1` → `22.1.1`. |
| [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr) — `@angular/common` | XSRF token leakage from URL parsing disagreement | 19: `<=19.2.25`; 20: `<20.3.34` → `20.3.34`; 21: `<21.0.3` → `21.0.3`; Angular 22 is **not listed as affected** (no invented 22.x fix threshold). |
| [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5) — `@angular/compiler` | Two-way property-binding sanitization bypass / XSS | 19: `<=19.2.25`; 20: `<20.3.25` → `20.3.25`; 21: `<21.2.17` → `21.2.17`; 22: `<22.0.1` → `22.0.1`. |
| [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99) — `@angular/compiler`, `@angular/core` | i18n event-handler attribute XSS | 19: `<=19.2.25`; 20: `<20.3.27` → `20.3.27`; 21: `<21.2.19` → `21.2.19`; 22: `<22.0.1` → `22.0.1`. |
| [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg) — `@angular/compiler`, `@angular/core` | Sanitization bypass in directive host bindings / XSS | 19: `<=19.2.25`; 20: `<20.3.28` → `20.3.28`; 21: `<21.2.20` → `21.2.20`; 22: `<22.1.0` → `22.1.0`. |
| [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg) — `@angular/core` | Hydration-state DOM clobbering and response-cache poisoning | 19: `<=19.2.25`; 20: `<20.3.25` → `20.3.25`; 21: `<21.2.17` → `21.2.17`; 22: `<22.0.1` → `22.0.1`. |
| [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3) — `@angular/router` | Numeric matrix-parameter SSR denial of service | 19: `<=19.2.25`; 20: `<20.3.32` → `20.3.32`; 21: `<21.2.24` → `21.2.24`; 22: `<22.2.0` → `22.2.0`. |
| [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7) — `@angular/router` | Unmatched empty-path outlet SSR denial of service | 19: `<=19.2.25`; 20: `<20.3.33` → `20.3.33`; 21: `<21.2.25` → `21.2.25`; 22: `<22.2.1` → `22.2.1`. |

The router advisories describe SSR-specific exploit preconditions, and the project is a browser-only SPA with no observed SSR. That reduces applicability for those specific SSR attack scenarios but does not remove npm audit findings, make Angular 19 supported, or waive dependency remediation. Several other advisories also concern SSR/cache features not present in the inspected app; their package audit status remains valid.

## Comparison with GitHub Actions run 47920029787

| Evidence | Package records / severities | Distinct advisory IDs |
|---|---|---|
| CI run `47920029787` (Dec 7, 2026; Node `22.23.5`, npm `10.9.9`) | 7; 4 high, 3 moderate | The saved Phase 10.6 report and retrieved failed-step log list 9 IDs. They include the direct router record/path but omit `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7`. |
| Fresh local audit (Dec 9, 2026; Node `26.13.1`, npm `11.20.0`) | 7; 4 high, 3 moderate | 11 IDs; both router advisories are present in the current `@angular/router` `via` data. |

Both missing router advisories were already public before the CI run; for example, the GitHub record for `GHSA-62vg-58rm-qff7` was reviewed/published in October 2026. Therefore, their absence cannot be explained solely by an advisory first appearing after Dec 7. The CI log is not the raw JSON response, and its npm version differs from the current local audit. Available evidence cannot distinguish an npm-client/reporting difference, registry/advisory snapshot difference, or another audit-service behavior. Treat the current 11-ID audit as the current evidence and retain the CI omission as an unexplained historical discrepancy; do not infer that either router issue was fixed or absent then.

## Compatibility and support evidence

Angular’s current [version compatibility table](https://angular.dev/reference/versions) lists:

| Angular line | Node.js | TypeScript | RxJS | Support status on assessment date |
|---|---|---|---|---|
| 20.0/20.1 | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.8 <5.9` | `^6.5.3 || ^7.4.0` | Unsupported; v20 support ended 2026-11-28. |
| 20.2/20.3 | same | `>=5.8 <6.0` | same | Unsupported; v20 support ended 2026-11-28. |
| 21.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.9 <6.0` | same | LTS through approximately June 2027. |
| 22.x | `^22.22.3 || ^24.15.0 || ^26.0.0` | `>=6.0 <6.1` | same | Active support; LTS ends approximately June 2028. |

The published candidates below were checked against npm metadata on 2026-12-09. They are peer-compatible candidates, not approved pins or proof of a target lockfile install/audit:

| Stage candidate family | Framework/compiler | CLI/build-angular | CDK | Toolchain intersection |
|---|---|---|---|---|
| Angular 20 | `20.3.36` | `20.3.43` | `20.2.14` | Node `^20.19.0 || ^22.12.0 || >=24`; TypeScript `>=5.8 <6.0` (also official table); RxJS `^6.5.3 || ^7.4.0`; core `20.3.36` requires Zone.js `~0.15.0`; build peers accept Karma `^6.3.0`. |
| Angular 21 | `21.2.27` | `21.2.32` | `21.2.14` | Node `^20.19.0 || ^22.12.0 || >=24`; TypeScript `>=5.9 <6.0` (build-angular is tighter than compiler-cli); same RxJS; core permits Zone.js `~0.15.0 || ~0.16.0`; build peers accept Karma `^6.3.0`. |
| Angular 22 | `22.3.2` | `22.3.0` | `22.3.0` | Node `^22.22.3 || ^24.15.0 || >=26`; TypeScript `>=6.0 <6.1`; RxJS `^6.5.3 || ^7.4.0`; core permits Zone.js `~0.15.0 || ~0.16.0`; build peers accept Karma `^6.3.0`. |

Additional verified metadata: `@angular/compiler-cli@22.3.2` requires compiler exactly `22.3.2`; build-angular `22.3.0` peers on Angular 22 and TypeScript `>=6.0 <6.1`; CDK `22.3.0` peers on Angular 22/23 and RxJS 6.5.3/7.4+; TypeScript `6.0.3` is published. Current `ng2-charts@8.0.0` peers allow Angular/CDK `>=19`, RxJS 6.5.3/7.4+, and Chart.js 3/4; `ng2-charts@11.0.0` raises Angular/CDK minimums to `>=22` while retaining RxJS and Chart.js 3/4 ranges. The package is a direct dependency of CDK and no `@angular/material` dependency is declared. The project already uses Chart.js 4.6.2, RxJS 7.8.2, and Zone.js 0.15.1, which fit the cited target peer ranges.

The current Node policy is not yet a sufficient Angular 22 declaration: `.nvmrc` is `22`, and `package.json` allows `>=22.0.0 <23.0.0`; both permit Node releases below the Angular 22 floor. If Node 22 remains the selected line, change those declarations and CI together in a separately approved implementation to enforce `>=22.22.3 <23.0.0` (and verify the actual pinned runtime, e.g. Node `22.23.5`).

## Migration path assessment

Angular’s official [release/update policy](https://angular.dev/reference/releases#breaking-change-policy-and-update-paths) says an `ng update` target must be supported and the source must be within one major; multiple-major upgrades are done one major at a time. The old 19→20→21→22 sequence was reasonable when Angular 20 was supported, but by this assessment date its first target is unsupported. A direct 19→21 or 19→22 update skips more than one major and does not satisfy the published rule.

**Required revision before implementation:** pause migration and obtain an approved path from Angular’s current update guidance or an explicitly documented exception/technical decision for a short-lived Angular 20 transition. If a temporary unsupported 20 checkpoint is chosen to cross the major boundary, it must be treated only as an unshipped migration checkpoint, with no production release, minimal dwell time, full gates, and explicit owner acceptance of the support-policy deviation. Recheck exact update-guide instructions, package peers, support dates, and advisories immediately before execution. Do not assume npm’s `22.3.2` audit suggestion or the old runbook makes this route approved.

The compatibility candidate package families themselves remain peer-valid on the recorded metadata. The blockers are support-policy validity of the first hop, the old Node engine/`.nvmrc` floor, and absence of an installed/tested target graph. Existing staged tests, `npm ls`, audit, application regressions, accessibility checks, and rollback gates remain required for every checkpoint.

## Non-Angular findings and remaining risks

- No non-Angular production advisory record appears in the fresh `--omit=dev` audit. This describes only the current lockfile and production dependency scope; it does not predict vulnerabilities in an upgraded graph.
- Development dependencies were excluded by the requested production audit. This assessment does not claim the full development dependency tree is vulnerability-free.
- Angular 20 is unsupported; Angular 19 remains unsupported and has a failing production audit. Candidate peer metadata is not evidence that package installation, compilation, tests, runtime behavior, accessibility, or bundle budgets pass.
- A future Angular 21/22 graph may introduce, remove, or resolve advisories. Re-audit the complete generated lockfile after each stage and require the approved final production audit gate.
- The local audit used Node 26/npm 11, unlike the documented Node 22/npm 10 CI runtime. The audit ran successfully as an audit request, but this runtime difference is a caveat for reproducing the exact CI observation.

## Release readiness and recommendation

**Production release: NO-GO.** The current production audit fails with high and moderate Angular findings, and Angular 19 is unsupported. A future target’s advisory thresholds appear satisfied by the recorded Angular 22.3.2 candidate, but only a peer-valid clean install and fresh full production audit can establish remediation.

**Overall conclusion: MIGRATION PLAN REQUIRES REVISION.** Resolve the unsupported Angular 20 intermediate-stage issue and update the Node 22 floor before implementation approval. Do not apply dependency fixes or begin migration as part of this reassessment.

## Evidence sources

- Official Angular [version compatibility](https://angular.dev/reference/versions) and [release/update policy](https://angular.dev/reference/releases).
- The 11 linked GitHub Advisory Database records in the advisory table above; audit package paths and direct-record severity from the fresh `npm audit --omit=dev --json` output.
- npm package metadata queried 2026-12-09 for candidate Angular framework/compiler, CLI/build, CDK, TypeScript, RxJS, Zone.js, `ng2-charts`, Chart.js, and Playwright packages.
- Project manifests and lockfile: `package.json`, `package-lock.json`; prior audit/CI details: `ANGULAR-MIGRATION-PLAN.md`, `ANGULAR-MIGRATION-REVIEW.md`, `ANGULAR-DEPENDENCY-COMPATIBILITY.md`, `SECURITY-ADVISORY-VERIFICATION.md`, `PHASE-10-6-REMOTE-CI-VALIDATION-REPORT.md`, and `PHASE-10-7-BRANCH-PROTECTION-READINESS-REPORT.md`.

No package manifest, lockfile, source file, existing documentation, Git history, or GitHub setting was changed. This report is the only file created for this reassessment; no dependency remediation or migration was performed.