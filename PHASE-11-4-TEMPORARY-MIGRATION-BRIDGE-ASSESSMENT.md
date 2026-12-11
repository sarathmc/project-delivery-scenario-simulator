# Phase 11.4 — Angular Temporary Migration Bridge Feasibility Assessment

**Assessment date:** 2026-12-09  
**Recommendation: OFFICIAL GUIDANCE INSUFFICIENT — OWNER/EXPERT DECISION REQUIRED**  
**Production release:** NO-GO  
**Scope:** Read-only feasibility assessment. No migration or implementation is authorized.

## Executive summary

Angular 20 can plausibly be used as a short-lived technical checkpoint: Angular's interactive guide exposes adjacent 19→20, 20→21, and 21→22 steps, and the official compatibility table provides runtime/compiler constraints for those majors. This is not evidence that the project’s schematics were executed or that the full package graph will install, build, test, or pass audit.

The proposed sequence is **not established as compliant with Angular's published update policy**. The official release policy says the `ng update` target must be supported. Angular 20 support ended 2026-11-28, so 19→20 would target an unsupported release as of this assessment. The policy does not state an exception for an unsupported version used only as a temporary migration checkpoint, nor does it explicitly prohibit such a private, non-production checkpoint. It therefore cannot be represented as officially supported. A one-major-at-a-time sequence is necessary but does not, by itself, satisfy the separate supported-target condition.

Technical containment is possible in principle through an isolated branch/workspace and strict release controls. Existing repository automation does not fully enforce those safeguards: CI runs for pushes and pull requests but has no environment, release, tag, or Angular-major guard; previously inspected GitHub configuration had no active branch protection. Thus manual controls would be required unless separately authorized enforcement is added. Neither feasibility nor safeguards resolve the published-policy ambiguity.

**Decision:** do not start option B based on this assessment. Obtain a written Angular-policy/qualified expert determination and explicit owner acceptance of any policy exception first. Treat Angular 20 only as a migration artifact if such an exception is approved; never deploy, tag, publish, or release it. Production remains NO-GO pending a supported approved route and a final clean lockfile-backed production audit.

## Evidence labels and project baseline

- **Official policy / compatibility:** Angular release, version, update, and Update Guide pages fetched 2026-12-09.
- **Repository fact:** current manifests, lockfile, runtime declaration, and workflow inspected for this assessment.
- **Dated package metadata:** candidate package versions and peer ranges reported in Phase 11.2/11.3 from registry queries on 2026-12-09. These are not pins or proof of a functioning target graph.
- **Assessment:** technical interpretation; not an Angular guarantee or migration result.

The repository is an npm Angular 19 application: Angular runtime/compiler packages resolve to `19.2.25`, CLI/build to `19.2.27`, CDK to `19.2.19`, TypeScript to `5.7.3`, RxJS to `7.8.2`, and Zone.js to `0.15.1`. It uses standalone components, Signals/computed state, lazy routing, forms, `ng2-charts`/Chart.js, Karma/Jasmine unit tests, and Playwright E2E. No Angular Material dependency is declared. `package.json` permits Node `>=22.0.0 <23.0.0`, `.nvmrc` says `22`, and CI pins Node `22.23.5` and npm `10.9.9`.

The current CI workflow has a functional unit/E2E/build job, an independent unsuppressed `npm audit --omit=dev` job, and a Gitleaks job. It has no deploy job, explicit release/tag gate, or check that prevents an Angular 20 commit from being built or an artifact from being released. GitHub branch protection was reported inactive in Phase 10.7; that is historical configuration evidence and must be rechecked before any future work.

## Official policy and route evidence

### Published rules

On the assessment date, Angular's support table listed Angular 22 Active, Angular 21 LTS, and Angular 20 unsupported; Angular 20 LTS ended 2026-11-28. Angular 19 is also unsupported. The release page says an `ng update` target must be supported and the source must be within one major. For multiple majors, it instructs projects to perform each major one at a time.

The Angular Update Guide page can be selected for 19→20, 20→21, and 21→22. The adjacent 19→20 guide confirms there are documented instructions for that historical pair, not that Angular 20 remains a supported target now. The guide's existence does not override the release page's supported-target condition. `angular.dev/update` describes the guide as customized update instructions; no reviewed official page addresses an unsupported temporary bridge as a special exception.

### Interpretation

The two policy conditions are independent. Route B observes the one-major-at-a-time shape, but its first target fails the currently published supported-target condition. Official guidance neither expressly authorizes nor expressly forbids an unsupported, private migration-only checkpoint. Therefore:

- Calling 19→20→21→22 **officially supported** is not defensible from the published evidence.
- Calling the route **technically plausible** is reasonable but remains unverified for this project until actual package/schematic execution is separately authorized and validated.
- An owner can accept organizational risk, but that acceptance is a documented exception, not evidence of Angular policy compliance.
- No command, schematic, install, test, build, or audit was run in this read-only assessment.

## Transition feasibility and compatibility

The following ranges are from Angular's official compatibility table. They describe compatibility, not support status or migration success.

| Transition | Official runtime/compiler ranges | Project fit and migration considerations | Feasibility conclusion |
|---|---|---|---|
| 19→20 | Angular 19.2 historical: Node `^18.19.1 || ^20.11.1 || ^22.0.0`, TypeScript `>=5.5 <5.9`; Angular 20.2/20.3: Node `^20.19.0 || ^22.12.0 || ^24.0.0`, TypeScript `>=5.8 <6.0`, RxJS `^6.5.3 || ^7.4.0`. Angular 20.0/20.1 tighten TypeScript to `<5.9`. | CI Node `22.23.5` and RxJS `7.8.2` fit. Current TS `5.7.3` does not meet the Angular 20 floor; it must move to a compatible 5.8/5.9 version selected against exact CLI/build peers. CDK, framework, compiler/compiler-cli, CLI/build must be aligned; current CDK is 19.x. | Adjacent guide and compatible version ranges make a transition technically plausible. It targets unsupported Angular 20 and is not an officially supported target under current policy. |
| 20→21 | Angular 20.3: Node `^20.19.0 || ^22.12.0 || ^24.0.0`, TypeScript `>=5.8 <6.0`; Angular 21: same Node range, TypeScript `>=5.9 <6.0`, same RxJS range. | Node `22.23.5` and RxJS `7.8.2` fit. Choose TypeScript 5.9.x within exact package peers. Angular framework/CLI/compiler/build/CDK must be moved as a coordinated major checkpoint. | Adjacent documented guide step; dated candidate peer metadata exists. Not executed or verified. Angular 20's unsupported status persists during the source checkpoint; it does not turn Angular 20 into a maintained release. |
| 21→22 | Angular 21: Node `^20.19.0 || ^22.12.0 || ^24.0.0`, TypeScript `>=5.9 <6.0`; Angular 22: Node `^22.22.3 || ^24.15.0 || ^26.0.0`, TypeScript `>=6.0 <6.1`, same RxJS range. | CI Node `22.23.5` meets the Angular 22 floor, but `.nvmrc` and `package.json` do not enforce it. Move TypeScript to 6.0.x and align those declarations with CI only under separate authorization. Update Angular/CDK packages together; test chart wrapper peers and app behavior. | Adjacent guide step and documented ranges indicate technical plausibility. Exact target peer graph and migration outcome remain unverified. |

### Project-specific impact

- **Standalone / Signals / computed forecasts:** no architectural rewrite is indicated by the available evidence. Review schematic and compiler changes; preserve calculation semantics and verify reactive output after each checkpoint.
- **Routing / forms / lazy loading:** align router/forms with the Angular family and inspect migration diagnostics and existing user flows. The application uses standard lazy routing and Angular forms; no project-specific incompatibility has been established.
- **CDK / Material:** CDK is directly declared; Material is not. CDK must match each Angular major's peers and actual imports. No Material migration should be invented.
- **Chart integration:** current `ng2-charts@8` metadata was reported to accept Angular >=19 and Chart.js 4; candidate `ng2-charts@11` was reported for Angular >=22. This is dated peer evidence only. Keep or change the wrapper only after exact execution-time peer validation and chart rendering/lifecycle/accessibility tests.
- **RxJS / Zone.js:** RxJS 7.8.2 fits the cited official ranges. Check Zone.js against each selected Angular core peer; do not remove Zone.js or adopt zoneless behavior as incidental upgrade work.
- **Testing:** actual project unit test setup is Karma/Jasmine, not Vitest; E2E uses Playwright. Preserve both unless a concrete compatibility requirement is established. Run tests after every approved checkpoint, including persistence/restore, scenario comparison, JSON/CSV export, chart alternatives, keyboard and responsive flows.
- **CLI/build:** exact CLI, compiler-cli, build-tool and CDK peers are version-specific. Phase 11.2 records dated candidates (Angular 20 framework/compiler family `20.3.36`, CLI/build `20.3.43`, CDK `20.2.14`; Angular 21 framework/compiler family `21.2.27`, CLI/build `21.2.32`, CDK `21.2.14`; Angular 22 framework/compiler family `22.3.2`, CLI/build `22.3.0`, CDK `22.3.0`). Do not treat these as approved pins; refresh metadata and full peer intersections immediately before any authorized work.

Potential breaking changes are those announced for each major and emitted by the exact schematics/compiler; no source-level defects can be asserted without running them. Obtain and review migration diffs rather than presuming standalone, Signals, routing, or tests require a rewrite.

## Security implications

Phase 11.1's fresh production audit reported seven vulnerable direct Angular package records (4 high, 3 moderate) covering eleven distinct advisories. The actual advisory implementation packages are common, compiler, core, and router; other direct audit records inherit findings through Angular dependency paths. Thresholds below are evidence from the prior advisory review, not proof of audit state on a new lockfile.

| Advisory | Affected implementation package(s) | Angular 20 first fixed | Angular 21 first fixed | Angular 22 first fixed / status | Bridge / final-target implication |
|---|---|---:|---:|---|---|
| `GHSA-48r7-hpm6-gfxm` | `@angular/common` | `20.3.25` | `21.2.17` | `22.0.1` | Angular 20 bridge must be at least its threshold; target candidate above threshold is not audit proof. |
| `GHSA-39pv-4j6c-2g6v` | `@angular/common` | `20.3.25` | `21.2.17` | `22.0.1` | Same. |
| `GHSA-jhpw-976m-542j` | `@angular/common` | `20.3.27` | `21.2.19` | `22.0.2` | Same. |
| `GHSA-p297-fm68-3q8c` | `@angular/common` | `20.3.28` | `21.2.20` | `22.1.1` | Same. |
| `GHSA-jfgx-762w-99vr` | `@angular/common` | `20.3.34` | `21.0.3` | Angular 22 not listed as affected | A 20 bridge below threshold would retain this finding; no 22 fix threshold should be invented. |
| `GHSA-58w9-8g37-x9v5` | `@angular/compiler` | `20.3.25` | `21.2.17` | `22.0.1` | Angular 20 bridge must meet threshold; final candidate threshold is not audit proof. |
| `GHSA-jj27-h5hq-8x99` | `@angular/compiler`, `@angular/core` | `20.3.27` | `21.2.19` | `22.0.1` | Align affected packages; audit each graph. |
| `GHSA-hh8m-fm6v-7cvg` | `@angular/compiler`, `@angular/core` | `20.3.28` | `21.2.20` | `22.1.0` | Align affected packages; audit each graph. |
| `GHSA-rgjc-h3x7-9mwg` | `@angular/core` | `20.3.25` | `21.2.17` | `22.0.1` | Bridge threshold and final audit both required. |
| `GHSA-ff3f-86qr-9cv3` | `@angular/router` | `20.3.32` | `21.2.24` | `22.2.0` | Bridge threshold and final audit both required. |
| `GHSA-62vg-58rm-qff7` | `@angular/router` | `20.3.33` | `21.2.25` | `22.2.1` | Bridge threshold and final audit both required. |

Angular 20 may retain several of these vulnerabilities if an early 20.x or insufficiently patched 20.3 package set is used. Even a bridge set meeting all listed Angular 20 thresholds would remain an **unsupported framework state** and cannot receive the normal guarantee of ongoing Angular security maintenance. Do not stay there for development beyond the minimum migration checkpoint. The final Angular 22 candidate thresholds appear to cover the applicable advisories, with the XSRF advisory not listing Angular 22 as affected; only a fresh, unsuppressed audit of the actual final lockfile establishes the result.

CI run `47920029787` displayed seven records with the same severity count as the fresh audit, but omitted `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7` from the retrieved log. Phase 11.1 included both; the cause remains unverified. Do not infer either router advisory was fixed or absent. No additional non-Angular vulnerability was reported in the Phase 11.1 production-only audit, but development dependencies and any future target graph were not thereby cleared.

## Alternative strategy comparison

| Option | Official policy | Technical/package feasibility | Security and release exposure | Assessment |
|---|---|---|---|---|
| A. Direct 19→22 | Violates one-major-at-a-time rule; guide warning and release policy do not authorize a multi-major `ng update`. | No direct schematic/package migration evidence. | Avoids an Angular 20 runtime checkpoint but does not cure policy or target graph uncertainty. | Do not recommend. |
| B. 19→20→21→22, 20 temporary only | Each hop is adjacent, but 19→20 targets unsupported Angular 20. Official docs neither explicitly permit nor define an exception for a temporary bridge. | Plausible based on adjacent guide pages and version ranges; not executed or proven for this app. | Can reduce dwell time and prohibit deployment, but 20 may retain advisories and is unsupported. | Do not proceed without explicit owner risk acceptance and written expert/Angular policy determination; not officially verified. |
| C. 19→21→22 | First hop skips a major and breaches the one-major update rule. | No compliant 19→21 schematic route evidenced. | Would avoid a 20 checkpoint only by taking the unverified skip. | Do not recommend as routine migration. |
| D. Other official route | No alternative route identified in reviewed current official materials. | Requires new authoritative evidence. | Could change as Angular support/update guidance changes. | Reassess only if official guidance or a supported source/target route changes. |

## Bridge safeguards and enforceability

If an authorized expert/owner later accepts a temporary Angular 20 bridge as an explicit policy exception, the following are minimum controls—not a recommendation to begin:

1. Keep all Angular 20 changes on an isolated, access-controlled migration branch/worktree; do not merge or cherry-pick the 20 checkpoint into `main` or a release branch.
2. No Angular 20 deployment, release artifact, container/package publication, production tag, or release note. Use a short-lived validation artifact only if it cannot be promoted or deployed.
3. Proceed to Angular 21 immediately after the 20 checkpoint passes its migration gates; define a maximum dwell period and accountable owner before work starts.
4. Preserve an immutable known-good baseline and full checkpoint rollback for source, configuration, manifests, and lockfile.
5. At every checkpoint require `npm ci`, `npm ls` with no invalid peers, unit tests, Playwright, production build/bundle review, accessibility and project regression checks, plus an unsuppressed production audit. A failing audit must remain visible and stop progression/release according to the agreed gate.
6. Require independent review of schematic diffs and explicit confirmation that no output from the Angular 20 checkpoint is eligible for release.

**Existing enforcement gap:** current CI runs on pushes, pull requests, and manual dispatch, but does not test the Angular major, prohibit artifact/release publication from a bridge branch, or require an approval environment. The workflow currently has no deployment job, which reduces immediate deployment risk but is not a technical guarantee against manual artifact use. Phase 10.7 previously found no active branch protection; verify again before any future work. Therefore branch isolation, no-tag/no-release, dwell limit, and promotion denial are currently procedural controls, not enforced repository policy. Strong enforcement would require separately authorized workflow/GitHub configuration and a verified CI run. Do not make those changes under this assessment.

## Required decision and conditional execution gates

Before implementation, the owner must decide whether to seek an authoritative Angular clarification or accept a documented exception after qualified independent review. The decision must explicitly acknowledge that Angular 20 is unsupported and that the route is not shown to comply with the published supported-target rule. A separate explicit implementation authorization is still required.

If such authorization is later granted, recheck support dates, official update guide, exact package engines/peers, advisory data, and all third-party dependencies. Use a clean known-good baseline and checkpoint each hop. Align framework/compiler/compiler-cli/CLI/build/CDK packages; coordinate Node declarations and CI; select TypeScript within each complete peer intersection. Never use force installs, legacy peer resolution, audit suppression, or unverified overrides. Roll back the complete checkpoint on any failed gate.

The final release gate is distinct from migration checkpoints: require a currently supported final target, clean reproducible install and peer tree, passing required test/build/accessibility/release checks, and final lockfile-backed `npm audit --omit=dev` with no disallowed findings. **Production remains NO-GO.**

## Sources

Official Angular material fetched 2026-12-09:
- [Angular versioning, support schedule, and breaking-change/update-path policy](https://angular.dev/reference/releases#breaking-change-policy-and-update-paths)
- [Angular version compatibility](https://angular.dev/reference/versions)
- [Keeping Angular projects up-to-date](https://angular.dev/update)
- [Update Guide: 19.0→20.0](https://angular.dev/update-guide?l=3&v=19.0-20.0)
- [Update Guide: 20.0→21.0](https://angular.dev/update-guide?l=3&v=20.0-21.0)
- [Update Guide: 21.0→22.0](https://angular.dev/update-guide?l=3&v=21.0-22.0)

Project evidence: `package.json`, `package-lock.json`, `.nvmrc`, `.github/workflows/ci.yml`, `PHASE-11-1-ANGULAR-SECURITY-REASSESSMENT.md`, `PHASE-11-2-REVISED-ANGULAR-MIGRATION-STRATEGY.md`, `PHASE-11-3-MIGRATION-STRATEGY-VALIDATION-REPORT.md`, `ANGULAR-MIGRATION-PLAN.md`, `ANGULAR-DEPENDENCY-COMPATIBILITY.md`, and `SECURITY-ADVISORY-VERIFICATION.md`. Exact package candidates and advisory thresholds are dated evidence summarized in those documents, not tested target dependencies.

No dependencies, source files, package manifests, lockfile, CI workflows, Git history, or GitHub settings were modified. No package installation, migration command, schematic, test, build, or audit was run. This report does not authorize migration or production use of Angular 20.