# Phase 11.2 — Revised Angular Migration Strategy and Compatibility Assessment

**Assessment date:** 2026-12-09  
**Conclusion: STRATEGY REQUIRES FURTHER INVESTIGATION**  
**Production release:** NO-GO  
**Authorization:** Planning only; this report does not authorize or perform migration.

## Executive summary

Angular 22 is the conditional preferred destination: it is currently Active, the inspected Angular 22 package candidates satisfy the reported security-advisory fix thresholds, and the project's existing Node 22 CI pin (`22.23.5`) satisfies Angular 22's official Node floor. The Angular 22 candidate requires TypeScript 6.0.x, while this project currently resolves TypeScript 5.7.3. Local `.nvmrc` and `package.json` engine declarations also do not enforce Angular 22's Node minimum.

No policy-conforming update sequence from the current Angular 19 baseline to a currently supported major is established. Angular's official rule requires a supported target no more than one major ahead. Therefore 19→20 targets an unsupported release, and direct 19→21 or 19→22 skips a major. Do not treat either a direct multi-major update or an unsupported Angular 20 checkpoint as routine supported guidance. Obtain an owner-approved resolution based on explicit official guidance or a documented exception before implementation.

The fresh Phase 11.1 production audit remains **7 vulnerable direct Angular package records (4 high, 3 moderate) covering 11 advisory IDs**. Angular 22 candidate patch thresholds are evidence of potential coverage only—not proof that a future dependency graph installs, tests, builds, or audits cleanly. Production remains NO-GO until the final lockfile-backed, unsuppressed production audit and all release gates pass.

## Evidence labels and inspected baseline

- **Official policy:** Angular support/update/runtime rules from official Angular documentation checked on 2026-12-09.
- **Package metadata (dated):** exact versions and engines/peer dependencies observed from npm registry metadata on 2026-12-09. These are comparison candidates, not approved pins or an installed graph.
- **Project fact:** declarations and resolutions found in the repository manifests/lockfile and CI configuration.
- **Assessment:** reasoning or conditional recommendation derived from those facts.

Project facts: the manifest/lockfile use npm; Angular runtime/framework packages resolve to `19.2.25`, CLI/build tooling to `19.2.27`, CDK to `19.2.19`, TypeScript to `5.7.3`, RxJS to `7.8.2`, Zone.js to `0.15.1`, Chart.js to `4.6.2`, `ng2-charts` to `8.0.0`, Karma to `6.4.4`, Jasmine core to `5.6.0`, and Playwright to `1.65.2`. The manifest engine is `>=22.0.0 <23.0.0`; `.nvmrc` contains `22`. CI pins Node `22.23.5` and requires npm `10.9.9`.

The project is a browser-only standalone Angular SPA with lazy routing, Signals/computed state, a direct CDK dependency, `ng2-charts`, Zone.js, Karma/Jasmine, and Playwright. No `@angular/material` dependency is declared. A separate user-provided pnpm/mobile/Angular 21 compatibility context does not match these inspected npm/Angular 19 artifacts; it is not used as this project's baseline and no mobile/Expo stack change is proposed.

## Official support and update policy

| Major | Official status on 2026-12-09 | Official Node.js range | Official TypeScript range | Official RxJS range |
|---|---|---|---|---|
| Angular 19 | Unsupported | Historical 19.2 range: `^18.19.1 || ^20.11.1 || ^22.0.0` | Historical 19.2 range: `>=5.5.0 <5.9.0` | `^6.5.3 || ^7.4.0` |
| Angular 20 | Unsupported; LTS ended 2026-11-28 | `^20.19.0 || ^22.12.0 || ^24.0.0` | 20.0/20.1: `>=5.8.0 <5.9.0`; 20.2/20.3: `>=5.8.0 <6.0.0` | `^6.5.3 || ^7.4.0` |
| Angular 21 | LTS through approximately 2027-06 | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.9.0 <6.0.0` | `^6.5.3 || ^7.4.0` |
| Angular 22 | Active; LTS ends approximately 2028-06 | `^22.22.3 || ^24.15.0 || ^26.0.0` | `>=6.0.0 <6.1.0` | `^6.5.3 || ^7.4.0` |

**Official rule:** `angular.dev/reference/releases` says an `ng update` target must be supported and the source must be within one major of the target; multi-major changes are performed one major at a time. `angular.dev/update` directs users to the interactive Update Guide for customized steps. The guide provides instructions, not an exemption from the published support/update-path rule. A selected 19→20 guide page does not make Angular 20 a currently supported target. No official evidence inspected establishes a different supported shortcut for this baseline.

The existing Node `22.23.5` CI pin meets the Angular 22 Node requirement. However, `.nvmrc` is only `22` and `package.json` permits Node `22.0.0` onward, including releases below `22.22.3`; these declarations must be aligned with any separately authorized Angular 22 implementation. The actual CI npm pin is `10.9.9`; this assessment does not infer a new npm requirement from Angular's compatibility table.

## Migration route comparison

| Option | Route | Policy/technical assessment | Decision |
|---|---|---|---|
| A | 19→21→22 | The 20→21 and 21→22 portions are adjacent majors, but 19→21 skips a major. Angular 21 is supported, yet official policy does not permit treating it as a 19-source `ng update` target under the one-major rule. | Not established as a conforming route. Do not begin it as an ordinary staged migration. |
| B | 19→22 directly | Skips two major boundaries and violates the one-major-at-a-time rule. Peer metadata and compatible runtime ranges do not establish schematic support for bypassing the required major hop. | Not supported by current evidence; reject as the default route. |
| C | Another currently supported target (Angular 21) | Angular 21 is the other currently supported major, but a direct 19→21 transition still skips Angular 20. Choosing a different current target does not resolve the update-policy constraint. | Does not provide a verified compliant route. |

Angular 20 cannot be recommended as a maintained intermediate destination because it is unsupported. If an owner later proposes using it as a short-lived technical bridge, that is an explicit exception to the published supported-target policy—not a supported route—and requires a separate written decision, no release/deployment from that checkpoint, minimal dwell time, and full validation. This report does not approve that exception. A future Angular release or new official migration instruction may change the route assessment; recheck before deciding.

## Package compatibility matrix

The versions below are **dated npm metadata candidates**, not approved pins. Framework, compiler and compiler-cli need coordinated alignment; CLI/build/CDK versions may use different patch numbers. Confirm each exact package's current `engines` and `peerDependencies`, full graph, and support status again at execution time.

| Package family | Current project resolution | Angular 20 dated candidate | Angular 21 dated candidate | Angular 22 dated candidate / constraints |
|---|---|---|---|---|
| Framework: `@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `platform-browser-dynamic`, `router` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2`; align framework family. Core peers exact compiler `22.3.2`, RxJS `^6.5.3 || ^7.4.0`, Zone.js `~0.15.0 || ~0.16.0`; Node `^22.22.3 || ^24.15.0 || >=26.0.0`. |
| `@angular/compiler-cli` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2`; compiler exact match; TypeScript `>=6.0 <6.1`; Node same Angular 22 floor. |
| `@angular/cli` | `19.2.27` | `20.3.43` | `21.2.32` | `22.3.0`; Node `^22.22.3 || ^24.15.0 || >=26.0.0`; exact alignment with the framework's major required. |
| `@angular-devkit/build-angular` | `19.2.27` | `20.3.43` | `21.2.32` | `22.3.0`; peers on Angular 22, TypeScript `>=6.0 <6.1`, Node Angular 22 range, optional Karma `^6.3.0`. Existing application and Karma builders are candidates to retain pending schematic/build checks. |
| `@angular/cdk` | `19.2.19` | `20.2.14` | `21.2.14` | `22.3.0`; CDK 22 peers on Angular core/common/forms/platform-browser `^22.0.0 || ^23.0.0`, RxJS `^6.5.3 || ^7.4.0`. No Material package is declared; preserve CDK only as justified by actual imports/use. |
| TypeScript | `5.7.3` | 20.3 candidate `>=5.8 <6.0`; choose only within full peer intersection | 21.2 build requirement `>=5.9 <6.0` (compiler-cli peer is broader; build/table governs) | Published `6.0.3` candidate; official and build requirement `>=6.0 <6.1`. Angular's TypeScript constraint is independent from any mobile/Expo constraints. |
| Node.js / npm | CI `22.23.5` / `10.9.9`; local declaration floor `22.0.0` | Node `^20.19.0 || ^22.12.0 || >=24.0.0` | Same as 20/21 official range | Node `^22.22.3 || ^24.15.0 || >=26.0.0`; CI pin qualifies. Align `.nvmrc`, `engines`, lock metadata and CI together if authorized. npm `10.9.9` is the project CI pin, not an Angular policy range. |
| RxJS / Zone.js | `7.8.2` / `0.15.1` | RxJS official range; core 20.3.36 Zone.js `~0.15.0` | RxJS official range; core 21.2.27 Zone.js `~0.15.0 || ~0.16.0` | RxJS `^6.5.3 || ^7.4.0`; core allows Zone.js `~0.15.0 || ~0.16.0`. Existing resolved versions fit candidate ranges; retain unless an actual peer or migration requires change. |
| `chart.js` / `ng2-charts` | `4.6.2` / `8.0.0` | Candidate Chart.js 4 remains in wrapper range | Same | Chart.js 4.6.2 is within v11's `^3.4.0 || ^4.0.0` peer; dated `ng2-charts@11.0.0` peers on Angular/CDK `>=22.0.0`, RxJS 6.5.3/7.4+, Chart.js 3/4. Current v8 metadata also accepts Angular >=19. Neither peer acceptance nor candidate metadata verifies chart rendering/lifecycle. |
| Karma / Jasmine | Karma `6.4.4`; Jasmine core `5.6.0`; `@types/jasmine` `5.1.x`; plugins present in lockfile | Preserve initially; candidate builder accepts Karma `^6.3.0` | Preserve initially; candidate builder accepts Karma `^6.3.0` | Build candidate accepts Karma `^6.3.0` (optional); retain Jasmine/plugins unless install, peer, or schematic evidence requires change; run full unit suite. |
| `@playwright/test` | `1.65.2` | Preserve initially | Preserve initially | `1.65.2` package engine is Node `>=20`; Angular 22's stricter Node floor governs. Keep Playwright independent of Angular builder and verify its Chrome installation in CI. |

Registry confirmation on 2026-12-09 covered the candidate core/compiler-cli/CLI/build/CDK versions and `ng2-charts@11.0.0`, plus current RxJS, Zone.js, Chart.js, Karma, Jasmine and Playwright package versions. Framework peers do not substitute for testing the complete dependency graph. Angular Material-specific migration guidance is not applicable because `@angular/material` is absent; the directly declared CDK still needs peer and usage validation. Do not treat a dated npm release as a runtime pin.

## Security remediation map

Phase 11.1's fresh `npm audit --omit=dev` used the existing lockfile and exited 1: **7 direct Angular package records, 4 high and 3 moderate, 0 critical, covering 11 distinct GHSAs**. Actual affected implementation packages are common, compiler, core and router; npm also reports direct framework records that inherit findings through Angular dependency relationships. The inherited records are not additional distinct vulnerabilities.

| GHSA | Affected implementation package(s) | First fixed threshold: Angular 20 / 21 / 22 | Angular 22 candidate `22.3.2` coverage evidence |
|---|---|---|---|
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) | `@angular/common` | `20.3.25` / `21.2.17` / `22.0.1` | Above threshold; not audit proof. |
| [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v) | `@angular/common` | `20.3.25` / `21.2.17` / `22.0.1` | Above threshold; not audit proof. |
| [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j) | `@angular/common` | `20.3.27` / `21.2.19` / `22.0.2` | Above threshold; not audit proof. |
| [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c) | `@angular/common` | `20.3.28` / `21.2.20` / `22.1.1` | Above threshold; not audit proof. |
| [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr) | `@angular/common` | `20.3.34` / `21.0.3` / Angular 22 not listed as affected | Not listed as affected; do not invent a 22.x fix threshold. |
| [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5) | `@angular/compiler` | `20.3.25` / `21.2.17` / `22.0.1` | Above threshold; not audit proof. |
| [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99) | `@angular/compiler`, `@angular/core` | `20.3.27` / `21.2.19` / `22.0.1` | Above threshold; not audit proof. |
| [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg) | `@angular/compiler`, `@angular/core` | `20.3.28` / `21.2.20` / `22.1.0` | Above threshold; not audit proof. |
| [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg) | `@angular/core` | `20.3.25` / `21.2.17` / `22.0.1` | Above threshold; not audit proof. |
| [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3) | `@angular/router` | `20.3.32` / `21.2.24` / `22.2.0` | Above threshold; not audit proof. |
| [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7) | `@angular/router` | `20.3.33` / `21.2.25` / `22.2.1` | Above threshold; not audit proof. |

The seven direct records are `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, and `@angular/router`, all resolved at `19.2.25`; direct CDK is `19.2.19`. The Phase 11.1 npm audit suggested breaking-major versions (`22.3.2` for most records and `20.0.7` for platform-browser-dynamic); those suggestions are not an aligned package set or a migration prescription. No non-Angular production vulnerable record appeared in that specific audit, but dev dependencies were excluded and a future graph may add vulnerabilities.

CI run `47920029787` reported the same seven-record/severity count but displayed nine advisory IDs, omitting `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7`. The fresh Phase 11.1 audit included all eleven. Both router advisories predated the CI run, and the available CI log is not the raw JSON response. Cause remains unverified (possible client/reporting or advisory-data behavior); do not infer those advisories were fixed or absent. Preserve the discrepancy and require fresh JSON audit output at implementation checkpoints.

The router advisories concern SSR conditions while this application is a browser-only SPA; this context may reduce those specific exploit preconditions but does not erase the audit result, and it does not reduce release gates. Framework package updates must be coordinated; no separate non-Angular package fix is indicated for these eleven advisory records. Only a fresh final `npm audit --omit=dev` against the generated lockfile can verify remediation.

## Conditional strategy and implementation gates

**Target:** retain Angular 22 as a conditional preferred destination because it is Active, the runtime pin satisfies its documented Node floor, and dated candidate metadata intersects the current RxJS/Zone/chart/test ranges. This is target preference only, not a confirmed feasible migration route.

**Before any implementation:**

1. Owner and Angular-policy review must resolve the unsupported-hop conflict. Require current official instructions or a written exception decision; this assessment does not authorize Angular 20 bridge usage or a direct skip.
2. Separately authorize implementation and establish a clean, known-good, recoverable baseline and dedicated migration workstream. Confirm branch/worktree status at execution; this report does not authorize Git changes.
3. Refresh current support dates, update-guide instructions, exact npm versions, peer/engine ranges, advisories and full dependency audit immediately before each approved checkpoint. Select currently supported patches meeting every relevant advisory threshold; never copy this report's dated candidates as pins without revalidation.
4. Coordinate all Angular framework/compiler/compiler-cli/CLI/build/CDK packages against actual published peer constraints. If Angular 22 remains selected, use a supported Node line at or above `22.22.3`, update `.nvmrc` and `package.json` engines with CI, and move TypeScript to a compatible `6.0.x` only after confirming complete package peer intersections. Keep RxJS, Zone.js, Chart.js, Karma/Jasmine and Playwright unless actual peer/schematic evidence requires a change.

**At every legitimately approved migration hop**, record exact package manifests/lockfile changes and schematic output. Require clean `npm ci`, `npm ls` with no invalid peers, unit/component tests, Playwright, production build and bundle budgets, and an unsuppressed `npm audit --omit=dev`. Stop on unsupported target, peer conflict, failed tests, new security finding, unexplained lockfile drift, or any result that needs force/legacy peer resolution, overrides, or suppression.

Project regression coverage must preserve the existing standalone/lazy route, Signals and computed forecasts, forms/control behavior, baseline/reset, LocalStorage validation/restore, scenario CRUD/comparison, JSON import/export validation, CSV formula-injection protection, chart lifecycle and accessible text alternatives, keyboard/reduced-motion/responsive behavior, and CI Chrome E2E flows. Review Angular CLI schematic and compiler diagnostics for forms/templates, routing, Signals, change detection, bootstrap/polyfills and `angular.json`; keep Zone.js and Karma/Jasmine unless an explicit migration is evidenced. No broad rewrite is proposed. Recheck storage/export/date calculations and chart rendering against the real migrated application, not mocks of the calculation engine.

**Rollback:** treat each authorized hop as a complete dependency/source/configuration/lockfile checkpoint. If a gate fails, stop and restore the whole checkpoint to its known-good parent using the approved repository process, then verify clean install, tree, tests, build and audit on the rollback state. Do not leave a partial manifest/lockfile rollback, force peer resolution, or release an unsupported intermediate state.

## Outstanding decisions and release boundary

- **Owner decision required:** confirm how the unsupported-target/one-major conflict is to be resolved. No supported, policy-conforming sequence from current Angular 19 is established by the evidence in this report.
- **Implementation authorization required:** Phase 11.2 is an assessment, not approval to edit source, dependencies, lockfiles, runtime declarations, CI, Git history, or GitHub settings.
- **Security:** the current seven direct Angular audit records and eleven advisory IDs remain unresolved on the current lockfile. Candidate thresholds are not proof of clean audit. No remediation, install, migration, test or build was performed for this assessment.
- **Production:** remain NO-GO until a final supported target/path is approved, lockfile-backed install and tests pass, required accessibility/build/release gates pass, and an unsuppressed final production audit has no disallowed findings.

## Sources

Official Angular guidance checked 2026-12-09:
- [Angular versioning, support schedule and update-path policy](https://angular.dev/reference/releases)
- [Angular version compatibility](https://angular.dev/reference/versions)
- [Keeping Angular projects up-to-date](https://angular.dev/update)
- [Interactive Angular Update Guide, 19.0→20.0 example](https://angular.dev/update-guide?l=3&v=19.0-20.0)

Package metadata checked 2026-12-09 from npm registry for candidate Angular 20/21/22 core/compiler-cli/CLI/build/CDK packages, `typescript@6.0.3`, `rxjs@7.8.2`, `zone.js@0.15.1`, `chart.js@4.6.2`, `ng2-charts@11.0.0`, Karma, Jasmine and Playwright. Candidate metadata is not installation evidence.

Advisory evidence: the eleven linked GitHub Advisory Database records in the table; fresh audit/package graph and CI discrepancy as recorded in `PHASE-11-1-ANGULAR-SECURITY-REASSESSMENT.md`. Project baseline and prior compatibility/advisory documents: `package.json`, `package-lock.json`, `.nvmrc`, `.github/workflows/ci.yml`, `TESTING.md`, `ANGULAR-MIGRATION-PLAN.md`, `ANGULAR-MIGRATION-REVIEW.md`, `ANGULAR-DEPENDENCY-COMPATIBILITY.md`, and `SECURITY-ADVISORY-VERIFICATION.md`.

No application source, tests, manifests, lockfile, `.nvmrc`, CI configuration, existing report, Git history, or GitHub settings were changed. No install, migration, remediation, build, or test command was run. This report is planning evidence only.