# Phase 19.1 — Angular Production Security Investigation

**Investigation date:** 2026-12-11  
**Repository:** `sarathmc/project-delivery-scenario-simulator`  
**Branch:** `main`  
**HEAD:** `73e69cae2983ef70bf7471fb97ced6615e7c2d98`  
**Upstream:** `origin/main` at the same commit  
**Outcome:** **ANGULAR 19 REMEDIATION NOT AVAILABLE — UPGRADE DECISION REQUIRED**

## Executive summary

No supported Angular 19 patch resolves the current production audit findings.

Verified facts:

- Angular 19.2.25 is the final published Angular 19 framework release.
- npm lists no Angular 19 framework package newer than 19.2.25.
- Official Angular support documentation lists Angular 19 as unsupported.
- Every current advisory explicitly lists `<= 19.2.25` as affected.
- The patched Angular 19 branch does not exist.
- Angular 21.2.27 is the latest Angular 21 LTS framework release and is newer than every patched 21.x threshold for the recorded advisories.
- Angular 22.3.3 is the latest framework release and also resolves the advisory ranges.
- The current Node.js 22.23.5 runtime satisfies Angular 21 and Angular 22 requirements.
- The current TypeScript 5.7.3 does not satisfy Angular 21 or Angular 22; it must be upgraded.
- The current ng2-charts 8.0.0 does not satisfy Angular 21 or Angular 22; it must be upgraded.
- The project does not use Angular Material, so no Material migration is required.
- The project is a browser-only application with no SSR/HttpClient/i18n/host-binding patterns identified in source.

Recommended decision:

1. Preserve Angular 19 until an authorized remediation plan is approved.
2. Prefer Angular 21.2.27 as the lower-risk supported target because it is an LTS line and patches every recorded advisory.
3. Execute the official sequential update sequence: Angular 19 -> 20 -> 21.
4. Upgrade TypeScript to 5.9.3 and ng2-charts to 10.0.0 during the Angular 21 step.
5. Keep Angular CLI, build tooling, compiler, framework, and CDK aligned.
6. Validate unit tests, E2E, build, audit, and CI before any release.

No dependency, source, test, or configuration change was made during this investigation.

## 1. Repository and runtime baseline

Repository:

- Root: `E:/Projects/project-delivery-scenario-simulator`
- Branch: `main`
- HEAD: `73e69cae2983ef70bf7471fb97ced6615e7c2d98`
- Upstream: `origin/main`
- Working tree: only `PHASE-18-5-DOCUMENTATION-PUBLICATION-REPORT.md` is untracked; no tracked changes are present.

Runtime:

- Node.js: `v22.23.5`
- npm: `10.9.9`
- Angular framework: `19.2.25`
- Angular compiler: `19.2.25`
- Angular CLI: `19.2.27`
- Angular build tooling: `19.2.27`
- Angular CDK: `19.2.19`
- Angular Material: not declared or installed
- TypeScript: `5.7.3`
- RxJS: `7.8.2`
- ng2-charts: `8.0.0`
- Chart.js: `4.6.2`

`npm ls --depth=0` exited 0 with no invalid or missing dependency.

`package.json` and `package-lock.json` have matching top-level dependency declarations. No package manifest or lockfile change was made.

## 2. Production audit findings

Command:

```text
npm audit --omit=dev --json
```

Exit code: **1**

Summary:

- 7 vulnerability records
- 4 high
- 3 moderate
- 0 critical

The seven records aggregate 11 distinct GitHub advisory IDs.

### Direct and transitive relationships

Direct production dependencies affected:

- `@angular/common`
- `@angular/compiler`
- `@angular/core`
- `@angular/forms`
- `@angular/platform-browser`
- `@angular/platform-browser-dynamic`
- `@angular/router`

Dependency relationships:

- `@angular/forms` depends on `@angular/common`, `@angular/core`, and `@angular/platform-browser`.
- `@angular/platform-browser` depends on `@angular/common` and `@angular/core`.
- `@angular/platform-browser-dynamic` depends on `@angular/compiler`, `@angular/common`, `@angular/core`, and `@angular/platform-browser`.
- `@angular/router` depends on `@angular/common`, `@angular/core`, and `@angular/platform-browser`.

All affected packages are direct declarations in this project. The npm audit records for forms, platform-browser, and platform-browser-dynamic are aggregate/severity records inherited from their vulnerable direct dependencies.

## 3. Advisory inventory

| Advisory | Package | Severity | Affected range | Patched range | Application relevance |
|---|---|---|---|---|---|
| `GHSA-48r7-hpm6-gfxm` | `@angular/common` | High | `<=19.2.25` | 20.3.25 / 21.2.17 / 22.0.1 | DatePipe/formatDate; application uses static format strings, so exploitability is reduced |
| `GHSA-39pv-4j6c-2g6v` | `@angular/common` | High | `<=19.2.25` | 20.3.25 / 21.2.17 / 22.0.1 | HttpTransferCache/SSR only; application does not use SSR |
| `GHSA-jhpw-976m-542j` | `@angular/common` | High | `<=19.2.25` | 20.3.27 / 21.2.19 / 22.0.2 | HttpTransferCache/SSR only; application does not use SSR |
| `GHSA-p297-fm68-3q8c` | `@angular/common` | Moderate | `<=19.2.25` | 20.3.28 / 21.2.20 / 22.1.1 | Hierarchical HttpClient + SSR; application does not use HttpClient or SSR |
| `GHSA-jfgx-762w-99vr` | `@angular/common` | Moderate | `<=19.2.25` | 20.3.34 / 21.0.3 / 22.x | HttpClient XSRF; application does not use HttpClient |
| `GHSA-58w9-8g37-x9v5` | `@angular/compiler` | Moderate | `<=19.2.25` | 20.3.25 / 21.2.17 / 22.0.1 | Sensitive two-way property bindings; no matching pattern found |
| `GHSA-jj27-h5hq-8x99` | `@angular/compiler`, `@angular/core` | High | `<=19.2.25` | 20.3.27 / 21.2.19 / 22.0.1 | i18n event-handler attributes; no i18n usage found |
| `GHSA-hh8m-fm6v-7cvg` | `@angular/compiler`, `@angular/core` | Moderate | `<=19.2.25` | 20.3.28 / 21.2.20 / 22.1.0 | Directive host bindings; no matching pattern found |
| `GHSA-rgjc-h3x7-9mwg` | `@angular/core` | High | `<=19.2.25` | 20.3.25 / 21.2.17 / 22.0.1 | Hydration/SSR; application does not use SSR |
| `GHSA-ff3f-86qr-9cv3` | `@angular/router` | High | `<=19.2.25` | 20.3.32 / 21.2.24 / 22.2.0 | SSR numeric URL matrix parameters; application does not use SSR |
| `GHSA-62vg-58rm-qff7` | `@angular/router` | High | `<=19.2.25` | 20.3.33 / 21.2.25 / 22.2.1 | SSR empty-path outlet matching; application does not use SSR |

The application’s browser-only architecture lowers exploitability for the SSR/HttpClient advisories, but it does not remove the vulnerable package versions or clear the dependency audit gate.

## 4. Angular 19 patch investigation

Official support evidence:

- Angular official release documentation states Angular v2-v20 are no longer supported.
- Angular 19.2.x is listed as unsupported.
- Angular 19 is outside active support and LTS.
- The official version compatibility table lists Angular 19.2.x as historical/unsupported.

npm evidence:

- `@angular/core@19` latest available: `19.2.25`
- `@angular/common@19` latest available: `19.2.25`
- `@angular/compiler@19` latest available: `19.2.25`
- `@angular/cli@19` latest available: `19.2.27`
- `@angular/cdk@19` latest available: `19.2.19`

Advisory evidence:

- Every recorded advisory lists `<=19.2.25` as affected.
- No advisory provides an Angular 19 patched version.
- The only patched branches are Angular 20.3.x, 21.x, and 22.x.

Conclusion:

**Safe Angular 19 remediation is not available.** Workarounds can reduce exposure for some advisories, but they do not remove vulnerable packages from the dependency graph or make the audit pass.

## 5. Supported upgrade paths

### Recommended path: Angular 19 -> 20 -> 21

Target:

- Angular framework/compiler/runtime: `21.2.27`
- Angular CLI/build tooling: `21.2.33`
- Angular CDK: `21.2.14`
- TypeScript: `5.9.3`
- RxJS: `7.8.2` remains compatible
- ng2-charts: `10.0.0`
- Chart.js: `4.6.2` remains compatible
- Node.js: `22.23.5` remains compatible

Why this target:

- Angular 21.2.27 is the latest Angular 21 LTS framework release.
- It is newer than every patched 21.x threshold in the advisory inventory.
- It remains supported until the Angular 21 LTS end date.
- It requires only TypeScript 5.9, which is a smaller toolchain change than Angular 22's TypeScript 6 requirement.
- ng2-charts 10.0.0 supports Angular 21 and remains compatible with Chart.js 4.

### Alternative path: Angular 19 -> 20 -> 21 -> 22

Target:

- Angular framework/compiler/runtime: `22.3.3`
- Angular CLI/build tooling: `22.3.1`
- Angular CDK: `22.3.3`
- TypeScript: `6.0.3`
- RxJS: `7.8.2` remains compatible
- ng2-charts: `11.0.0`
- Chart.js: `4.6.2` remains compatible
- Node.js: `22.23.5` is compatible with Angular 22.

This path clears the advisory ranges and is officially supported, but it introduces a larger TypeScript and framework migration surface. The Angular CLI and build tooling are aligned at 22.3.1 while the framework packages are at 22.3.3; Angular's major version is aligned even when patch levels differ.

## 6. Compatibility matrix

| Target | Angular packages | CLI/build | CDK | TypeScript | RxJS | Node.js | ng2-charts |
|---|---|---|---|---|---|---|---|
| Current 19 | 19.2.25 | 19.2.27 | 19.2.19 | 5.7.3 | 7.8.2 | 22.23.5 | 8.0.0 |
| Recommended 21 | 21.2.27 | 21.2.33 | 21.2.14 | 5.9.3 | 7.8.2 | 22.23.5 | 10.0.0 |
| Alternative 22 | 22.3.3 | 22.3.1 | 22.3.3 | 6.0.3 | 7.8.2 | 22.23.5 | 11.0.0 |

Compatibility facts:

- Angular 21 core requires Node `^20.19.0 || ^22.12.0 || >=24.0.0`.
- Angular 21 compiler-cli requires TypeScript `>=5.9 <6.1`.
- Angular 21 CLI/build tooling requires Node `^20.19.0 || ^22.12.0 || >=24.0.0`.
- Angular 22 core requires Node `^22.22.3 || ^24.15.0 || >=26.0.0`.
- Angular 22 compiler-cli requires TypeScript `>=6.0 <6.1`.
- Angular 22 CLI/build tooling requires Node `^22.22.3 || ^24.15.0 || >=26.0.0`.
- RxJS 7.8.2 remains compatible with Angular 21 and 22.
- Angular CDK 21 and 22 peers are compatible with the corresponding framework.
- ng2-charts 10 supports Angular 21; ng2-charts 11 supports Angular 22.

## 7. Migration and regression effort

### Angular 19 -> 20

Expected work:

- Run official Angular update schematics.
- Update framework, CLI, build tooling, compiler, and CDK together.
- Update TypeScript to a compatible 5.8.x release.
- Resolve any deprecation or compiler diagnostics.
- Re-run unit, E2E, build, and audit.

### Angular 20 -> 21

Expected work:

- Run official Angular update schematics.
- Update TypeScript to 5.9.3.
- Upgrade ng2-charts to 10.0.0.
- Re-run unit, E2E, build, and audit.
- Review TypeScript and test configuration changes generated by Angular tooling.

### Angular 21 -> 22, if selected

Expected work:

- Run official Angular update schematics.
- Upgrade TypeScript to 6.0.3.
- Upgrade ng2-charts to 11.0.0.
- Review Angular 22 migration diagnostics and deprecated APIs.
- Re-run unit, E2E, build, audit, and CI.

Application-specific risk is moderate rather than high because the application uses standalone components, signals, inject, and current Angular APIs, but it has not been tested against Angular 21 or 22.

## 8. Option assessment

| Option | Security outcome | Compatibility | Breaking changes | Migration effort | Risk |
|---|---|---|---|---|---|
| Stay on Angular 19 | Unresolved | Current | None | None | Critical |
| Apply Angular 19 workaround only | Partial exposure reduction | Current | Low | Low | High; audit remains failing |
| Upgrade to Angular 21.2.27 | All recorded advisory ranges patched | Node 22.23.5 compatible; TypeScript/ng2-charts upgrade required | Major framework update | Moderate | Medium; recommended |
| Upgrade to Angular 22.3.3 | All recorded advisory ranges patched | Node 22.23.5 compatible; TypeScript 6/ng2-charts 11 required | Major framework update | Higher | Medium-to-high |

## 9. Recommended solution

Recommended founder decision:

- Approve an Angular 21.2.27 remediation path.
- Execute the official sequential migration: Angular 19 -> 20 -> 21.
- Upgrade TypeScript to 5.9.3.
- Upgrade ng2-charts to 10.0.0.
- Keep RxJS and Chart.js unchanged unless migration diagnostics require otherwise.
- Keep Angular CLI, build tooling, compiler, framework, and CDK on aligned 21.x versions.
- Validate:
  - `npm ls --depth=0`
  - unit/component tests
  - Playwright E2E
  - production build
  - `npm audit --omit=dev --json`
  - Gitleaks
  - CI

Do not use npm's generic `fixAvailable` recommendation as the migration plan. It recommends Angular 22.3.3 for framework packages but does not provide an aligned CLI/build-tooling plan and would unnecessarily jump past the supported Angular 21 LTS target.

## 10. Required founder decisions

1. Approve Angular 21.2.27 as the security remediation target.
2. Approve the sequential Angular 19 -> 20 -> 21 migration.
3. Approve TypeScript 5.9.3 and ng2-charts 10.0.0 changes.
4. Approve a dedicated migration branch/worktree and regression validation.
5. Approve production release only after a clean audit and successful CI.

## 11. Final production release recommendation

**NO-GO.**

Angular 19 cannot be safely remediated because no patched Angular 19 release exists and Angular 19 is unsupported. The supported, lower-risk remediation is Angular 21.2.27 through the official sequential migration sequence, subject to explicit founder approval and full regression validation.
