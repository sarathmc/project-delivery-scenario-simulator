# Phase 11.3 — Migration Strategy Independent Validation Report

**Assessment date:** 2026-12-09  
**Conclusion: MIGRATION ROUTE NOT VERIFIED**  
**Production release:** NO-GO  
**Scope:** Read-only independent review. This report does not authorize or perform migration.

## Executive summary

The Phase 11.2 conclusion that no currently supported, policy-conforming Angular 19-to-22 route has been established is supported by the official Angular documentation checked for this review. Angular's release policy says the `ng update` target must be supported and the source must be within one major; the Update Guide's 19→21 and 19→22 selections themselves warn that `ng update` cannot update across more than one major. Angular 20 reached end of support on 2026-11-28. Thus neither a direct skip nor a currently unsupported Angular 20 bridge is verified as a compliant migration route.

The guide can display a requested source/target pair, but its selectable UI is not evidence that the CLI supports that multi-major operation. A technically attempted migration, an officially documented update route, and a supported production release are separate claims. Current npm metadata shows candidate package/peer compatibility only; no target graph, schematic execution, install, test, build, or audit was performed. Angular 22 remains a conditional destination, not an approved path or a verified security remediation.

The supplied Phase 11.2 change record for `.junie/plans/delivery-scenario-simulator-phase-1.md` changes only the three Stage status markers to done; it shows no edits to the stages' descriptions or sub-items. Local Git cannot independently corroborate this because the plan is ignored and untracked. The status changes are reasonable as completion tracking for the Phase 11.2 assessment, provided “done” is not read as migration-route approval.

## Scope and evidence labels

- **Official Angular policy:** Angular's release/support, compatibility, update and Update Guide pages fetched on 2026-12-09.
- **Dated package metadata:** exact package versions, engines and peer ranges recorded from npm registry queries on 2026-12-09. These are candidates, not approved pins or an installed dependency graph.
- **Project evidence:** Phase 11.1/11.2 reports, previous migration documents and the planning-document change record supplied in this session.
- **Not independently reproducible from Git:** the planning file is excluded by the repository `.gitignore`, is not tracked, and Git reports no commit/history for that path.

## Phase 11.2 unresolved questions and findings

| Question left open | Independent finding |
|---|---|
| Does Angular officially permit `ng update` from 19 directly to 22? | No. The release policy requires source within one major and says multi-major upgrades are done one major at a time. The 19→22 Update Guide page repeats that `ng update` cannot span more than one major. |
| Does the Update Guide offer evidence for a direct supported route? | It allows a user to select 19.0 as source and 22.0 as target and displays a warning. A selectable pair is not permission to execute a multi-major `ng update`; it does not override the release policy. |
| Can 19→20→21→22 be called supported today? | No, not under the published current-target rule: Angular 20 is unsupported, with LTS ending 2026-11-28. The route contains an unsupported target/checkpoint. |
| Is 19→21→22 supported? | No. The first hop skips major 20 and the 19→21 Update Guide selection explicitly warns against a multi-major `ng update`. The subsequent 21→22 hop is adjacent but does not cure the first-hop issue. |
| Do schematics make the route feasible? | Angular documents `ng update` migrations and the Update Guide, but the reviewed material does not certify a 19→22 schematic run or authorize bypassing the one-major rule. Package metadata is not schematic-execution evidence. An unsupported Angular 20 package may still be published, but that does not make it a supported target. |
| Is there another currently supported route? | Angular 21 is currently LTS and Angular 22 is Active. Neither supplies a compliant first hop from 19 under the stated policy. No other supported route was identified in the reviewed official materials. |
| Are Angular 22 package/security claims proven? | No. Candidate peer intersections and advisory fixed-version thresholds are documented; a real compatible lockfile graph and clean audit remain unverified. |

## Official migration-route evidence

On 2026-12-09, Angular's release table listed Angular 22 as Active (LTS ends approximately June 2028), Angular 21 as LTS (ends approximately June 2027), and Angular 20 as unsupported (support ended 2026-11-28). Angular versions 2 through 19 are no longer supported.

The release policy states the two conditions for `ng update`: the target version must be supported, and the source must be within one major of the target. For multiple majors, Angular says to perform each update one major at a time. The guide page for 19.0→20.0 presents adjacent-version instructions; it does not establish that Angular 20 remains a supported target as of this assessment date. The 19.0→21.0 and 19.0→22.0 guide pages both show this warning: “You can't run `ng update` to update Angular applications more than one major version at a time.”

| Option | Official-policy assessment | Technical/production distinction | Decision |
|---|---|---|---|
| Angular 19→22 directly | Violates the one-major `ng update` limit. A guide page being selectable does not change this. | No direct migration/schematic execution was attempted or evidenced. Peer compatibility would not prove migration success. | **Not verified; do not treat as supported.** |
| Angular 19→20→21→22 | Each numerical hop is adjacent, but 20 is no longer a supported target under the published policy. | A short-lived technical bridge may be imaginable, but the official material reviewed does not authorize an unsupported checkpoint as an exception. It must not be a production state. | **Not a currently supported route.** Requires written owner decision and authoritative clarification/exception before any work. |
| Angular 19→21→22 | The first hop skips 20 and violates the one-major rule. | The supported status of Angular 21 does not validate the 19→21 first hop. | **Not verified; do not use as routine path.** |
| Alternative currently supported target | Angular 21 and 22 are the supported majors identified; neither resolves the first-hop constraint. | No alternate official path identified in the pages reviewed. | **Further official clarification required.** |

**Decision:** retain Phase 11.2's unresolved route conclusion. The appropriate next decision is not to guess at a workaround: request clarification from Angular's official support/documentation channel or obtain a documented owner-approved exception after qualified technical review. Until then, do not run migrations, and do not describe an Angular 20 bridge as supported. An exception would be an organizational risk acceptance, not proof that the route conforms to published policy.

## Package compatibility validation

The Phase 11.2 candidates were rechecked against the npm metadata evidence captured on 2026-12-09. This validates published package existence and stated metadata only; it does not validate a complete installation or schematic path.

| Family | Current project resolution | Dated candidates and compatibility evidence | Finding |
|---|---|---|---|
| Angular framework/core/compiler/compiler-cli | Framework/compiler `19.2.25`; compiler-cli `19.2.25` | Angular 20 core/compiler/compiler-cli `20.3.36`; Angular 21 `21.2.27`; Angular 22 `22.3.2`. Core/compiler/compiler-cli must be aligned; Angular 22 compiler-cli requires compiler exactly `22.3.2`. | Candidate versions exist; no installation or migration evidence. |
| CLI and build | CLI/build-angular `19.2.27` | Angular 20 CLI/build `20.3.43`; Angular 21 `21.2.32`; Angular 22 `22.3.0`. Angular 22 build requires TypeScript `>=6.0 <6.1`, Angular 22 peers, and a supported Node line. | Patch versions need not equal framework patch; refresh all peers at execution time. |
| CDK / Material | CDK `19.2.19`; no Material dependency declared | CDK `20.2.14`, `21.2.14`, `22.3.0`; respective peers accept their corresponding Angular lines (CDK 22 peers on Angular 22/23) and RxJS 6.5.3/7.4+. | CDK package compatibility is candidate evidence; inspect actual imports. No Material migration is implicated by the manifest. |
| Node.js / TypeScript | CI Node `22.23.5`, npm `10.9.9`; TS `5.7.3`; `.nvmrc` is `22`, engine permits `>=22.0.0 <23.0.0` | Angular 20/21 official Node range: `^20.19.0 || ^22.12.0 || ^24.0.0`; Angular 22: `^22.22.3 || ^24.15.0 || ^26.0.0`. TS: Angular 20.3 `>=5.8 <6.0`; Angular 21 `>=5.9 <6.0`; Angular 22 `>=6.0 <6.1`; candidate TS `6.0.3`. | Existing CI Node pin meets Angular 22's Node 22 floor, but local declarations do not enforce it. Update declarations only under separate implementation authorization. |
| RxJS / Zone.js | RxJS `7.8.2`; Zone.js `0.15.1` | Angular 20–22 compatibility tables accept RxJS `^6.5.3 || ^7.4.0`; candidate Angular cores accept the existing Zone.js line (20 `~0.15.0`; 21/22 `~0.15.0 || ~0.16.0`). | Candidate peer intersection appears compatible; retain only after full graph validation. |
| Chart wrapper / Chart.js | `ng2-charts@8.0.0`, `chart.js@4.6.2` | Candidate `ng2-charts@11.0.0` peers on Angular/CDK `>=22.0.0`, RxJS 6/7 and Chart.js 3/4; current v8's recorded peer range accepts Angular >=19 and Chart.js 3/4. | Both are metadata compatibility evidence, not chart rendering, lifecycle or accessibility tests. Replacement is not yet demonstrated as required. |
| Unit/E2E tooling | Karma `6.4.4`, Jasmine core `5.6.0`, Playwright `1.65.2` | Angular 22 build candidate's optional Karma peer is `^6.3.0`; Playwright's Node engine is `>=20`; TypeScript `6.0.3` is published. | No package replacement is established. Validate full peer graph and browser tests with any authorized target. |

Do not treat these dated candidates as pins. Recheck official support, exact package engines/peers, Angular CLI/Material-CDK guidance where applicable, the entire dependency tree, and third-party package compatibility immediately before an authorized implementation. A candidate range is not evidence the current application compiles or functions on that candidate.

## Security advisory outcomes

Phase 11.1's fresh production audit reported **7 vulnerable direct Angular package records: 4 high, 3 moderate, 0 critical**, covering the following 11 advisories. The seven records are common, compiler, core, forms, platform-browser, platform-browser-dynamic, and router at Angular `19.2.25`; npm's direct records include inherited dependency paths. The actual advisory implementation packages are common, compiler, core and router.

| Advisory | Affected implementation package(s) | First fixed version on Angular 20 / 21 / 22 | Angular 22 candidate finding |
|---|---|---|---|
| GHSA-48r7-hpm6-gfxm | `@angular/common` | `20.3.25` / `21.2.17` / `22.0.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-39pv-4j6c-2g6v | `@angular/common` | `20.3.25` / `21.2.17` / `22.0.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-jhpw-976m-542j | `@angular/common` | `20.3.27` / `21.2.19` / `22.0.2` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-p297-fm68-3q8c | `@angular/common` | `20.3.28` / `21.2.20` / `22.1.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-jfgx-762w-99vr | `@angular/common` | `20.3.34` / `21.0.3` / Angular 22 not listed as affected | Not listed as affected; do not invent a 22.x fix threshold. |
| GHSA-58w9-8g37-x9v5 | `@angular/compiler` | `20.3.25` / `21.2.17` / `22.0.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-jj27-h5hq-8x99 | `@angular/compiler`, `@angular/core` | `20.3.27` / `21.2.19` / `22.0.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-hh8m-fm6v-7cvg | `@angular/compiler`, `@angular/core` | `20.3.28` / `21.2.20` / `22.1.0` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-rgjc-h3x7-9mwg | `@angular/core` | `20.3.25` / `21.2.17` / `22.0.1` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-ff3f-86qr-9cv3 | `@angular/router` | `20.3.32` / `21.2.24` / `22.2.0` | Candidate `22.3.2` is later than threshold; not audit proof. |
| GHSA-62vg-58rm-qff7 | `@angular/router` | `20.3.33` / `21.2.25` / `22.2.1` | Candidate `22.3.2` is later than threshold; not audit proof. |

CI run `47920029787` reported the same seven-record/severity count but its retrieved output omitted the two router advisory IDs above. The Phase 11.1 fresh audit included all eleven. Both router advisories predated the CI run; the raw CI audit JSON is unavailable, so the discrepancy remains unexplained. Do not treat the CI omission as a fix or absence. The listed Angular 22 thresholds suggest coverage of these Angular advisories by the dated framework candidate, with the XSRF advisory not listing Angular 22 as affected; only a fresh, unsuppressed audit of an actual target lockfile can verify the outcome. The earlier audit excluded development dependencies, and no claim is made about future non-Angular findings.

## Planning-document modification audit

**File:** `.junie/plans/delivery-scenario-simulator-phase-1.md`.

The complete change record supplied in the current-session history shows exactly three edits: `Stage 1`, `Stage 2`, and `Stage 3` headings changed from pending to `✓` done. The stage text, sub-items, requirements, architecture decisions, and instructions shown around those headings are unchanged. The status descriptions align with Phase 11.2 work: policy/route assessment, compatibility/security mapping, and publication/validation of its strategy report. “Done” records completion of those assessment tasks; it does not approve any migration route or supersede the report's conclusion that further investigation is required.

Independent Git verification was unavailable: `git ls-files --error-unmatch` reports that the path is not tracked, `git check-ignore -v` shows the root `.junie/` ignore rule, and status lists `.junie/` as ignored. Git diff and log therefore provide no repository history for this file. The supplied session patch is the available diff evidence, not a Git-backed historical record. No file was restored or changed for this review.

**Recommendation:** retain the three status updates as accurate Phase 11.2 task tracking, but keep the distinction between assessment completion and migration approval explicit. If this plan is to become a maintained/versioned project record, review that separately: the entire `.junie/` directory is ignored and the file is currently local-only, so Git cannot preserve or audit its history.

## Recommended strategy and gates

1. Keep the route **unverified** and do not run `ng update`, schematics, or dependency changes yet.
2. Obtain authoritative clarification on whether Angular intends an exception or an alternative for a source on an unsupported major when the next major is also unsupported. If the owner accepts a temporary Angular 20 bridge despite current policy, record it as an explicit policy exception—not a compliant route—and prohibit production deployment from that bridge. This report does not approve such an exception.
3. Before any authorized work, refresh the supported versions, update guide and exact registry peers; choose a current supported destination and solve the first hop on evidence. Revalidate Node/TypeScript declarations together with CI, and select compatible aligned framework/compiler/CLI/build/CDK packages.
4. For each separately approved and policy-justified hop, require a clean known-good checkpoint; clean `npm ci`; `npm ls` with no invalid peers; unit/component and Playwright tests; production build/bundle budgets; chart accessible alternatives and lifecycle checks; LocalStorage restore, scenario comparison and JSON/CSV regression checks; and unsuppressed `npm audit --omit=dev` with recorded JSON.
5. Roll back the complete dependency/source/configuration/lockfile checkpoint on a failed gate. Never use force installs, peer bypasses, audit suppression, or unverified overrides.

No migration path or package set in this report is authorization. **Production remains NO-GO** while the current Angular 19 advisories remain unresolved; release requires an approved supported route, final lockfile-backed clean production audit, and all release gates.

## Sources

Official Angular guidance fetched 2026-12-09:
- [Angular versioning, support schedule, and update paths](https://angular.dev/reference/releases#breaking-change-policy-and-update-paths)
- [Angular version compatibility](https://angular.dev/reference/versions)
- [Keeping Angular projects up-to-date](https://angular.dev/update)
- [Angular Update Guide: 19.0→20.0](https://angular.dev/update-guide?l=3&v=19.0-20.0)
- [Angular Update Guide: 19.0→21.0](https://angular.dev/update-guide?l=3&v=19.0-21.0)
- [Angular Update Guide: 19.0→22.0](https://angular.dev/update-guide?l=3&v=19.0-22.0)
- [Angular CLI `ng update` reference](https://angular.dev/cli/update)

Project and security evidence: `PHASE-11-1-ANGULAR-SECURITY-REASSESSMENT.md`, `PHASE-11-2-REVISED-ANGULAR-MIGRATION-STRATEGY.md`, `ANGULAR-MIGRATION-PLAN.md`, `ANGULAR-MIGRATION-REVIEW.md`, `ANGULAR-DEPENDENCY-COMPATIBILITY.md`, and `SECURITY-ADVISORY-VERIFICATION.md`. Exact package candidate evidence is dated npm metadata summarized in Phase 11.2, not a locked or installed target graph.

No source code, dependencies, package manifests, lockfile, CI configuration, Git history, or GitHub settings were changed. No package installation, Angular migration, schematic, audit, build, or test was run. This report is the only project file created for Phase 11.3.