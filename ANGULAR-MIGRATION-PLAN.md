# Angular 19 to Angular 22 Migration Assessment

**Assessment date:** 2026-12-06  
**Disposition:** Assessment only. No application, dependency, lockfile, runtime, or CI files were changed. This document does not approve or perform the migration.

## Evidence status

- **Confirmed fact:** supported by the cited official Angular compatibility/update documentation or authoritative package/advisory metadata reviewed on the evidence date.
- **Dated candidate:** package version/peer metadata observed on 2026-12-06; not an approved pin or a claim that it remains current.
- **Assumption:** an explicit planning choice that requires confirmation before implementation.
- **Recheck at execution:** refresh documentation, registry peers, advisory ranges, and installed graph immediately before the approved migration stage.

## Executive summary

The application currently resolves Angular framework packages to `19.2.25`, CLI and `@angular-devkit/build-angular` to `19.2.27`, CDK to `19.2.19`, TypeScript to `5.7.3`, RxJS to `7.8.2`, and Zone.js to `0.15.1`. The supported path is three separate major upgrades (19→20→21→22), using Angular schematics and validating the app at each checkpoint. Angular 22 requires TypeScript 6.0 and, if staying on Node 22, Node `22.22.3` or later.

The fresh `npm audit --omit=dev` remains failing: seven direct Angular package records carry eleven advisories (four high, three moderate by npm's record severity; no critical). The audit proposes major updates, but its targets are not a complete migration specification. In particular, audit metadata names `22.3.2` for core Angular packages while the registry query on this date showed CLI/build-angular releases only through `22.3.0`; resolve package-by-package registry versions and peer compatibility before pinning anything. Angular 19 is listed as unsupported in the official compatibility table and the fetched advisories state no 19.x patches for these findings.

**Recommendation:** migration assessment is complete; production remains **NO-GO** until a separately approved migration has completed all stages, the final dependency graph is reproducible and peer-valid, the production audit exits 0 without suppressions/overrides, and the full release gates pass.

## Verified project baseline

| Area | Current declaration / resolved evidence | Migration impact |
| --- | --- | --- |
| Angular runtime | `package.json` declares Angular runtime packages as `^19.2.0`; lockfile resolves common/compiler/core/forms/platform-browser/platform-browser-dynamic/router/compiler-cli to `19.2.25`. | Align all framework packages to mutually compatible target releases; do not copy audit fix suggestions package by package without checking the complete peer graph. |
| CLI, build, CDK | CLI and `@angular-devkit/build-angular` are declared `^19.2.27`, resolved `19.2.27`; CDK declared/resolved `^19.2.19` / `19.2.19`. | Update CLI/build/CDK in coordinated major-specific checkpoints. CLI/build version suffixes need not exactly match framework patch numbers; check published release metadata and peers. |
| TypeScript, RxJS, Zone.js | Declared `~5.7.2`, `~7.8.0`, `~0.15.0`; resolved `5.7.3`, `7.8.2`, `0.15.1`. | TypeScript must advance through each major's supported range, reaching `6.0.x` for Angular 22. RxJS 7.8 is within all compatibility ranges below. Check Zone.js peer range at each stage. |
| Charts | `ng2-charts ^8.0.0` resolved `8.0.0`; `chart.js ^4.6.2` resolved `4.6.2`. | ng2-charts 8 peer metadata allows Angular `>=19.0.0`, RxJS `^6.5.3 || ^7.4.0`, Chart.js `^3.4.0 || ^4.0.0`. Registry's ng2-charts 11.0.0 peer metadata requires Angular `>=22.0.0`; retain v8 only if the actual Angular 22 install/build/test validates it. Chart.js 4 remains in the wrapper's declared peer range; this does not prove rendered chart behavior/accessibility. |
| Test stack | Karma `~6.4.0`, Jasmine packages, Chrome launcher, Playwright `^1.65.2`; resolved Karma `6.4.4`, Jasmine core `5.6.0`, Playwright `1.65.2`. | Angular 22 build peer metadata observed for `@angular-devkit/build-angular@22.3.0` accepts Karma `^6.3.0`; `@angular/build@22.3.0` accepts Karma and Vitest peers. Keep Karma/Jasmine unless concrete migration requirements justify a test-runner change. Preserve Playwright and verify its browser install in CI. |
| Build/runtime config | `angular.json` uses `@angular-devkit/build-angular:application`, Zone.js polyfills and Karma test builder; `.nvmrc` is `22`, package engines admit `>=22.0.0 <23.0.0`, CI uses `.nvmrc`. | Current broad Node 22 policy will need a 22.22.3 floor at Angular 22. Update `.nvmrc`, engines and CI together only in an approved migration stage. Evaluate builder migration; do not change builders merely because an alternative exists. |
| App architecture | Lazy route to a standalone dashboard; feature uses Signals/computed state, forms and `BaseChartDirective`; no observed SSR, hydration, NgModules-heavy design, or `HttpClient` transfer cache. | No broad rewrite is anticipated. Run official migrations and compiler diagnostics and review app-specific behavior; observed lack of SSR does not clear framework advisories or replace audit remediation. |

Lockfile values above come from `npm ls --depth=0 --json`, not from package declarations or build-cache folders. Audit was rerun on 2026-12-06 and exited 1 with seven vulnerable direct records; exact transitive dependency details must be captured again before an approved migration because the registry/audit database changes over time.

## Compatibility matrix

Official Angular version compatibility table, checked 2026-12-06. Angular 19 is in the table's unsupported/historical section. For Angular 20.0/20.1 the TypeScript ceiling is stricter than for 20.2/20.3.

| Angular line | Supported Node.js | TypeScript | RxJS | Project/release implication |
| --- | --- | --- | --- | --- |
| 19.2.x (current) | `^18.19.1 || ^20.11.1 || ^22.0.0` | `>=5.5.0 <5.9.0` | `^6.5.3 || ^7.4.0` | Current resolved Node 22.23.5 and TS 5.7.3/RxJS 7.8.2 fit historical constraints. Angular 19 is unsupported. |
| 20.0.x / 20.1.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.8.0 <5.9.0` | `^6.5.3 || ^7.4.0` | Transition to a compatible TS 5.8 release; Node 22.23.5 fits. |
| 20.2.x / 20.3.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.8.0 <6.0.0` | `^6.5.3 || ^7.4.0` | Use compatible TS 5.8/5.9; prefer latest patched minor/patch after checking peers and advisories. |
| 21.x (official table groups 21.0/21.1/21.2) | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.9.0 <6.0.0` | `^6.5.3 || ^7.4.0` | Advance to TS 5.9.x; Node 22.23.5 fits. |
| 22.0.x | `^22.22.3 || ^24.15.0 || ^26.0.0` | `>=6.0.0 <6.1.0` | `^6.5.3 || ^7.4.0` | If policy remains Node 22-only, enforce Node `>=22.22.3 <23`; candidate TypeScript `6.0.3` satisfies the documented and package peer ranges. |

The live Angular docs table lists `22.0.x` constraints while the site build identifies itself as Angular `22.3.2`; treat the compatibility ranges as the official major-line compatibility constraints, then verify every exact target package's published peer metadata immediately before migration. Registry checks found `@angular/core@22.3.2`, but `@angular/cli@22.3.2` and `@angular-devkit/build-angular@22.3.2` returned 404; version listings showed CLI/build-angular up to `22.3.0`. The observed `@angular-devkit/build-angular@22.3.0` peer ranges include TypeScript `>=6.0 <6.1`, Angular core/compiler-cli `^22.0.0`, Karma `^6.3.0`, and Node `^22.22.3 || ^24.15.0 || >=26.0.0`. TypeScript `6.0.3` was published and satisfies the documented and tooling peer intervals on 2026-12-06. This is evidence against assuming identical patch numbers across packages, not a recommended final pin set.

### Third-party and toolchain constraints

- **ng2-charts / Chart.js:** Current ng2-charts 8 peer metadata supports Angular `>=19.0.0` and Chart.js `^3.4.0 || ^4.0.0`, so the metadata does not force an upgrade for Angular 22. Registry metadata for ng2-charts 11.0.0 instead sets Angular peers to `>=22.0.0`. Verify chosen wrapper version, Angular peer resolution, chart typings, tree-shaking and chart interactions in an actual target build; do not infer compatibility solely from Chart.js remaining on major 4.
- **Zone.js:** Current declaration is `~0.15.0`. Angular 22 core/build peer metadata observed permits `~0.15.0 || ~0.16.0`; check each intermediate major's core peer metadata before changing or retaining the current line.
- **CLI/build:** Keep `@angular/cli`, `@angular-devkit/build-angular` (or approved replacement), `@angular/compiler-cli`, framework packages and CDK on supported compatible release lines. Check each published package's engines/peerDependencies and `npm ls` output; exact package versions are intentionally deferred.
- **Builder/test runner:** Existing `application` builder and Karma/Jasmine setup are supported candidates to retain. Compare any official schematic changes, generated `angular.json` diffs, test-builder output and bundle sizes before accepting a move to `@angular/build` or Vitest.
- **Playwright:** The existing Playwright E2E runner is independent of Angular's unit-test builder; preserve the flows and verify the chosen Node/browser binaries and CI installation procedure.

## Security advisory assessment

Fresh production audit identified the seven direct package records below. The advisory IDs and affected ranges are from the live `npm audit --omit=dev --json`; the affected package semantics and patched version claims are cross-checked against the linked Angular/GitHub advisory pages or search results on 2026-12-06. “No 19.x patch” means the current advisory says Angular 19 is end-of-support/no longer patched; it is not a claim that upgrading automatically removes all future audit findings.

| Advisory | npm affected range / package | Risk summary | Minimum fixed release shown by advisory (20 / 21 / 22) |
| --- | --- | --- | --- |
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) | `@angular/common` `<=19.2.25` | Resource exhaustion in `formatDate` with excessive format input. | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v) | `@angular/common` `<=19.2.25` | Weak 32-bit `HttpTransferCache` key can cause cross-request response leakage/state poisoning. | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j) | `@angular/common` `<=19.2.25` | Ambiguous transfer-cache keys can reuse a response for semantically different requests. | `20.3.27` / `21.2.19` / `22.0.2` |
| [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c) | `@angular/common` `<=19.2.25` | Transfer-cache bypass/information leak with SSR/hydration and `withRequestsMadeViaParent`. | `20.3.28` / `21.2.20` / `22.1.1` |
| [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr) | `@angular/common` `<=19.2.25` | XSRF token may be sent to an attacker-controlled cross-origin URL due to URL parsing disagreement. | `20.3.34` / `21.0.3` / Angular 22 is not listed in the affected ranges |
| [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5) | `@angular/compiler` `<=19.2.25` | Sanitization bypass for sensitive native properties using two-way binding. | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99) | `@angular/compiler`, `@angular/core` `<=19.2.25` | XSS through translating static event-handler attributes in i18n metadata. | `20.3.27` / `21.2.19` / `22.0.1` |
| [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg) | `@angular/compiler`, `@angular/core` `<=19.2.25` | Sanitization bypass through directive host bindings on concrete elements. | `20.3.28` / `21.2.20` / `22.1.0` |
| [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg) | `@angular/core` `<=19.2.25` | SSR/hydration state DOM clobbering can poison transferred state/cache. | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3) | `@angular/router` `<=19.2.25` | SSR denial of service through numeric URL matrix parameter handling. | `20.3.32` / `21.2.24` / `22.2.0` |
| [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7) | `@angular/router` `<=19.2.25` | SSR denial of service via unmatched empty-path outlet route matching. | `20.3.33` / `21.2.25` / `22.2.1` |

The table gives advisory minima, not a recommendation to stop at those versions. Choose a currently supported, latest patched set in each major that simultaneously satisfies all advisory minima and the actual framework/toolchain peer ranges. The 22.x minimum column is not an exhaustive audit of the full 22.x production graph; rerun the audit after each checkpoint.

### Direct audit records and dependency paths

| Direct record (installed) | Findings represented in audit | npm suggested fix metadata |
| --- | --- | --- |
| `@angular/common@19.2.25` | Five Common advisories above; also shared via Angular framework dependencies. | `@angular/common@22.3.2` (major) |
| `@angular/compiler@19.2.25` | Two compiler advisories and shared framework dependency findings. | `@angular/compiler@22.3.2` (major) |
| `@angular/core@19.2.25` | Core advisories and shared framework dependency findings. | `@angular/core@22.3.2` (major) |
| `@angular/forms@19.2.25` | Inherits vulnerable common/core/platform-browser dependency paths. | `@angular/forms@22.3.2` (major) |
| `@angular/platform-browser@19.2.25` | Inherits common/core dependency advisories. | `@angular/platform-browser@22.3.2` (major) |
| `@angular/platform-browser-dynamic@19.2.25` | Inherits common/compiler/core/platform-browser findings through framework dependencies. | Audit metadata offers `20.0.7` (major); do not apply this isolated suggestion without checking alignment and peers. |
| `@angular/router@19.2.25` | Two router advisories and common/core dependency findings. | `@angular/router@22.3.2` (major) |

The audit's “fix available” values are npm resolution suggestions, not individually verified safe pins or proof that all advisories are fixed at that target. The successful target must have all aligned Angular packages, a valid CLI/build/test graph, and a fresh audit exit code 0; never use `--force`, suppression, or unverified overrides.

## Ordered migration stages

Each stage is a separately reviewed branch/commit checkpoint; do not combine majors. At each stage record manifest/lockfile diffs, migration output, `npm ls`, audit JSON, tests, build and bundle sizes. Stop at any invalid peer, failed release gate or unresolved security question.

### Stage 0 — Approved baseline capture

Before changing dependencies, obtain separate approval for implementation and verify the actual repository root and a clean committed tree. **Historical finding:** read-only Git inspection from the supplied project root on 2026-12-06 (`git status --short --branch`, `git branch --show-current`, `git rev-parse HEAD`, `git log -1 --oneline`) failed because the directory was reported as not a Git repository. That blocker was later resolved: on 2026-12-08, the repository root was verified as the current project root, branch `main`, at baseline commit `a085818b20b673b592ce2088a391d26d874aca37`, matching `origin/main`. The current CI implementation and reports are uncommitted changes, so the working tree is not a clean migration baseline. Recheck the root, branch, HEAD, synchronization, and clean-tree state at migration execution time; do not treat this recorded baseline as current migration approval.

Once the correct checkout is confirmed and before any edit, run and retain:

```text
git rev-parse --show-toplevel
git status --short --branch
git branch --show-current
git rev-parse HEAD
node --version
npm --version
```

Require the Git root to be the intended project, a clean worktree, and a recorded branch/HEAD. Then separately approve the implementation, recommend `chore/angular-22-migration`, and create/checkout it only when Git metadata is available and clean; never overwrite/delete a branch or create commits without explicit approval. Record Node/npm and package manifest/lock SHA-256 hashes with `Get-FileHash .\package.json, .\package-lock.json -Algorithm SHA256`, plus audit JSON, tests, build, and initial/lazy bundle sizes. Select a Node 22 version satisfying the current Angular 19 range, then capture `npm ci`, exact `npm ls --depth=0`, full `npm audit --omit=dev --json`, unit tests, Playwright, production build and bundle sizes. Existing Phase 5 evidence is 21 unit tests, 4 Playwright tests, successful production build and 249.06 kB raw initial bundle; reproduce rather than treating historical outputs as current proof.

### Approved stage command templates

These are execution templates, **not authorization to run them now**. Reopen the Angular Update Guide with the exact source/target pair, recheck package metadata and update the version selectors to the verified compatible target before running. Use the same clean, approved branch and preserve a known-good checkpoint before each stage. If CDK is not directly used, do not add or update it solely because it appears in this assessment.

For each transition, update Angular CLI/core one major at a time (and CDK only if present/needed), then run the shared checkpoint commands below:

```text
npx ng update @angular/cli@^20 @angular/core@^20
npx ng update @angular/cdk@^20
```

```text
npx ng update @angular/cli@^21 @angular/core@^21
npx ng update @angular/cdk@^21
```

```text
npx ng update @angular/cli@^22 @angular/core@^22
npx ng update @angular/cdk@^22
```

Run only the command pair for the current stage. The CDK command is conditional on CDK being a project dependency; omit it otherwise. Do not pass force or peer-bypass options. Select TypeScript within the stage intersection (20.3: `>=5.8 <6.0`; 21.2: `>=5.9 <6.0`; 22: `>=6.0 <6.1`) and align any required package versions through normal npm/Angular tooling after reviewing the schematic diff. Dated candidates are evidence to recheck, not prescribed pins.

If the approved schematic result leaves TypeScript outside the freshly verified stage interval, use the normal package manager to select a revalidated compatible version; the dated candidates on 2026-12-06 were TypeScript `5.9.3` for Angular 20.3/21.2 and `6.0.3` for Angular 22:

```text
npm install --save-dev typescript@5.9.3
```

```text
npm install --save-dev typescript@6.0.3
```

Use only the command corresponding to the stage, and only if needed after checking the exact compiler/build peer intersection at execution time.

After **every** stage, run:

```text
npm ci
npm ls --depth=0
npm ls
npm audit --omit=dev --json
npm test -- --watch=false --browsers=ChromeHeadless
npm run e2e
npm run build
```

Also perform the manual/automated accessibility review, check chart data alternatives and lifecycle, verify JSON export plus persisted scenario restore (there is no JSON import feature), CSV formula-injection defenses, responsive/reduced-motion behavior, and compare initial/lazy bundle sizes and configured budgets with the reproduced baseline. Record the lockfile diff, exact Node/npm/Angular/TypeScript versions, schematic output, audit result, test/build results, accessibility evidence, and bundle measurements before advancing.

**Expected changes and gate per stage:**

| Stage | Expected dependency/config/source scope | Pass criteria; otherwise stop |
| --- | --- | --- |
| Baseline | No source/dependency change; record hashes and baseline artifacts only after Git blocker is resolved. | Correct Git root, clean tree, known branch/HEAD, approved branch workflow, reproducible baseline and retained audit/test/build evidence. |
| 19→20 | Angular framework/CLI/build/CDK versions coordinated for 20; TypeScript supported by the selected 20 minor; generated schematic changes only. | Valid peers; successful clean install, unit/E2E/build, accessibility checks, chart/export/restore behavior, and audit with no unresolved high/critical issue. |
| 20→21 | Coordinated Angular 21 family and TypeScript 5.9.x; review schematics, templates, tests, and Zone.js behavior; do not silently switch testing or change detection defaults. | Same full checkpoint suite; no invalid peers, regression, or unresolved high/critical production advisory. |
| 21→22 | Coordinated Angular 22 family, compatible CLI/build/CDK, TypeScript 6.0.x, and Node 22 minimum `22.22.3` if Node 22 policy remains. Review chart wrapper compatibility and any required runtime/CI declarations. | Same full suite, target Node/TypeScript supported, all production peers valid, no unresolved high/critical advisory, accessible chart alternatives confirmed, build/budgets acceptable. |

At any failure, do not continue to the next major or apply `--force`, `--legacy-peer-deps`, audit suppressions, or unverified overrides. Roll back the entire failed stage to its known-good commit/checkpoint, including matching manifest, lockfile, source/configuration and evidence; then prove recovery using clean `npm ci`, `npm ls`, unit tests, Playwright and production build. If the repository context or checkpoint cannot be verified, stop and retain NO-GO.

### Stage 1 — Angular 19 → 20

1. Select the latest patched Angular 20 minor/patch that meets all advisory minima for that major and is actually published. Observe Angular's version guide for the exact 19→20 update and apply official `ng update` schematics one major at a time.
2. Coordinate framework packages, compiler-cli, CLI/build tooling and CDK; choose a TypeScript 5.8.x in the 20.0/20.1 range (`>=5.8 <5.9`) or a compatible 20.2/20.3 range (`>=5.8 <6.0`). Keep RxJS 7.8 unless target peers require otherwise; check Zone.js and chart-wrapper peers.
3. Review generated diffs, compiler/template diagnostics, builder/test config and deprecation messages. Run `npm ls`, unit/component suite, all Playwright journeys, accessibility regressions, production build/bundle comparison, and production audit. Do not start Stage 2 until reviewed and green, including the audit requirement.

### Stage 2 — Angular 20 → 21

1. On the verified 20 checkpoint, use the official 20→21 update guide and major-specific schematics; align framework, CLI/compiler/build/CDK packages.
2. Move TypeScript to a compatible 5.9.x (`>=5.9 <6.0`); confirm Node (22.12+ in the official range), RxJS, Zone.js, ng2-charts and test-builder peers using exact target release metadata.
3. Apply only required migration changes. Repeat all stage gates and the audit, compare warning/deprecation changes, and archive reports before continuing.

### Stage 3 — Angular 21 → 22

1. Use the official 21→22 update guide and schematics; align all Angular runtime/tooling/CDK packages to published compatible stable versions. The audit's `22.3.2` target cannot simply be assigned to every package: CLI/build package registry results observed on 2026-12-06 listed versions only to `22.3.0`, so identify the latest mutually compatible published versions then.
2. Upgrade TypeScript to `6.0.x` (`>=6.0 <6.1`). If maintaining Node 22, raise `.nvmrc`, package `engines`, and CI's runtime selection together to `>=22.22.3 <23`; alternatively seek explicit approval for Node 24.15+ or Node 26.0+ and standardize all environments on that line. Node 22.23.5 satisfies the current docs' final minimum.
3. Establish ng2-charts compatibility. Test existing 8.0.0 peers and actual app compilation/rendering; if replacing it with a wrapper release requiring Angular 22, inspect the chart configuration/API diff and visual regression. Consider CLI builder migration only if required/recommended by official tooling; compare config and outputs.
4. Run all final gates, exact approved Node CI workflow, clean `npm ci`, `npm ls` with no invalid peers, full audit exit 0, accessibility review and production build/bundle checks. Request release approval only after evidence is reviewed; this assessment itself is not migration approval.

### Stage 4 — Close-out / release decision

Document exact installed versions, lockfile, migration diffs, all gates and remaining findings. A passing test/build suite is not enough if audit or accessibility gates fail. If any gate is not met, mark NO-GO and remain on the latest verified checkpoint rather than applying unsafe workarounds.

## Expected project-specific changes

- **`package.json` and `package-lock.json`:** coordinate all declared `@angular/*` runtime packages (`common`, `compiler`, `core`, `forms`, `platform-browser`, `platform-browser-dynamic`, `router`), CDK, CLI, compiler-cli, build tooling, TypeScript, and any required Zone.js/test peer updates. Regenerate the lockfile intentionally within each approved checkpoint; retain npm audit and `npm ls` output. Do not hand-edit lock resolution or mix package versions across majors.
- **`.nvmrc`, package `engines`, `.github/workflows/ci.yml`:** enforce an Angular 22-compatible Node floor, CI and local toolchain as a single reviewed change; Node 22 only means `22.22.3` minimum, not any Node 22 release.
- **`angular.json`:** preserve `@angular-devkit/build-angular:application` unless a specific official migration requires a change. Inspect any test builder changes and compare optimized production build/bundle output.
- **`tsconfig*.json`:** strict mode is already on; update only for compiler-required option/deprecation changes and verify no accidental relaxation of strictness.
- **`src/app/**`:** no broad rewrite expected. Review compiler/schematic diagnostics affecting standalone imports, Signals/computed state, routing/lazy `loadComponent`, form/control behavior, templates, date calculations and chart component typings. Keep business logic in feature domain and preserve outputs unless tests reveal a concrete migration issue.
- **Chart integration:** `forecast-visualizations.component.ts` imports `BaseChartDirective`; verify package peer tree, registered Chart.js components, all chart datasets/tooltips and accessible text/table equivalent after wrapper updates.
- **Tests and E2E:** preserve calculation, validation, storage restore, CSV formula mitigation, comparison behavior, chart config/accessibility and persistence/export tests. Playwright journeys remain required. Avoid silently switching from Karma/Jasmine to Vitest; evaluate only from exact Angular 22 builder support and test migration cost.

## Regression gates and release acceptance

At **each major checkpoint**:

- `npm ci` on the approved runtime; `npm ls` has no invalid/missing peer dependencies; capture exact lockfile/package versions.
- All domain/unit and component tests pass. Verify calculations, validator boundaries, scenario restore, comparison, CSV formula injection mitigation, exports and chart configuration without mocking the core engine where real behavior is under test.
- All Playwright journeys pass: forecast interaction, scenario CRUD/comparison, persistence/reload, JSON/CSV export, responsive behavior and reduced motion.
- Strict TypeScript checks and production build pass; compare initial and lazy bundle sizes with a reproducible baseline (historical initial raw 249.06 kB) and review budgets/warnings.
- Accessibility regression: keyboard-only controls/focus order, accessible labels, screen-reader-friendly KPI updates, chart labels and complete textual/data-table alternatives, reduced motion, and available automated accessibility scan. Record manual/automated scope; do not claim WCAG conformance without appropriate review.
- Save full `npm audit --omit=dev --json`; inspect production dependency paths and require exit 0 before advancing. No suppressions, force installs or speculative overrides.

At final release additionally require clean lockfile reproduction, all gates in CI on the exact approved Node version, a production audit that exits 0 on the final lockfile, retained reports/artifacts, review of all code/config changes, and explicit release approval.

## Risks and rollback

**Risks:** Angular 19 is unsupported and has unresolved advisories; Angular 22's TypeScript 6 and Node floor are material runtime/toolchain changes; exact CLI/build versions don't necessarily share core's patch number; ng2-charts has version-dependent peer floors; builder/test-runner migrations can alter build/test behavior; SSR-specific advisory fixes still matter to framework health even though this app has no observed SSR; a clean audit at one date does not guarantee future safety. Angular update guide pages are dynamically populated, so select exact adjacent-major options and archive rendered instructions at execution time.

**Rollback procedure:** keep a known-good commit and branch per major stage; include the matching `package.json`, lockfile, source/config changes, audit/test/build reports and migration output. At first failed peer/security/test/build/accessibility gate, stop and revert that stage as a unit using the reviewed commit/branch; restore its matching lockfile, then run clean `npm ci`, `npm ls`, baseline tests and production build on the restored tree. Never attempt rollback by mixing old versions into a partially migrated lockfile. If a target major cannot pass all gates without force, suppression or unverified overrides, stop at NO-GO and escalate for a supported patched line or new approval.

## Sources and evidence notes

Sources checked 2026-12-06:

- [Angular version compatibility](https://angular.dev/reference/versions) — Node.js, TypeScript and RxJS ranges and unsupported Angular 19 historical status.
- [Angular update guide](https://angular.dev/update-guide) — select each adjacent pair (`19→20`, `20→21`, `21→22`) and current app complexity/options at execution time. The guide is interactive and should be re-opened with exact selections when implementing.
- [Angular npm package reference](https://angular.dev/reference/configs/npm-packages) — roles of framework, CLI/build and compiler packages.
- [ng2-charts npm package](https://www.npmjs.com/package/ng2-charts) and `npm view` peer metadata for `ng2-charts@8.0.0` / `ng2-charts@11.0.0`.
- npm registry `npm view` peer metadata for `@angular-devkit/build-angular@19.2.27`, `@angular-devkit/build-angular@22.3.0`, and `@angular/build@22.3.0`; these point-in-time records are not a replacement for checking all selected package versions during migration.
- Current `npm audit --omit=dev --json` output on 2026-12-06 and the [Angular/GitHub advisories](https://github.com/advisories/GHSA-48r7-hpm6-gfxm), [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v), [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j), [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c), [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr), [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5), [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99), [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg), [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg), [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3), [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7).
- Project evidence: `package.json`, `package-lock.json`, `angular.json`, `.nvmrc`, `.github/workflows/ci.yml`, `SECURITY-REVIEW.md`, `RELEASE-CHECKLIST.md`, `CALCULATION-VALIDATION.md`, and existing test/build workflow.

**Revalidate before implementation:** current latest patches and advisory ranges; exact Angular, CLI/build, CDK, TypeScript, Zone.js, Karma/Vitest, ng2-charts and Chart.js registry metadata; installability and peer consistency of final pins; full production and development audit; update-guide instructions; supported Node patch available in CI; and all security fixes against the final lockfile. No claimed patched version or audit result in this assessment substitutes for that execution-time verification.