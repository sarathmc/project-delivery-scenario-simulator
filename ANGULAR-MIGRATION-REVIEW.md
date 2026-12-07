# Independent Angular Migration Plan Review

**Review date:** 2026-12-06  
**Recommendation:** **APPROVE WITH CONDITIONS**  
**Release status:** **NO-GO** until an approved migration is implemented, verified, and the final production audit exits 0.

## Executive summary

The original plan has the right high-level direction: upgrade only across adjacent Angular majors, use the official migrations, retain the working browser-only architecture, and require a fresh production audit and regression suite. Independent checks confirm that Angular `22.3.2` framework packages meet the fixed-version thresholds for the 10 advisories affecting Angular 22; the remaining XSRF advisory does not list Angular 22 as affected. This establishes advisory-version coverage only, not that an unbuilt, uninstalled target lockfile or its complete transitive production graph is audit-clean.

The original plan should not be approved as an executable pin list. Its Angular 22 compatibility table reflects the official major-line compatibility constraints correctly, but exact package release metadata must be followed: Angular framework/compiler packages are available at `22.3.2`, while CLI, `@angular-devkit/build-angular`, and CDK were verified at `22.3.0`. Their peers allow that combination. Also, the advisory table needs correction/qualification for the XSRF advisory and the proposed versions must be rechecked immediately before implementation.

## Confirmed facts

- The live Angular compatibility page lists Angular `22.0.x`: Node `^22.22.3 || ^24.15.0 || ^26.0.0`, TypeScript `>=6.0.0 <6.1.0`, RxJS `^6.5.3 || ^7.4.0`. The same page lists Angular `21.0.x`–`21.2.x`, `20.0.x`–`20.3.x`, and the historical/unsupported Angular 19 ranges detailed in `ANGULAR-DEPENDENCY-COMPATIBILITY.md`.
- Angular’s release policy says `ng update` supports an update only when the target is supported and the source is no more than one major behind. The proposed 19→20→21→22 order is therefore appropriate; a direct 19→22 update is not the supported route.
- Registry metadata confirms the target candidate package split: framework packages and `compiler-cli` `22.3.2`; CLI, `@angular-devkit/build-angular`, and CDK `22.3.0`. The core/common/compiler/compiler-cli exact peers and build-tool TypeScript/Node constraints are documented in the compatibility matrix.
- The audit baseline reports seven direct Angular package records at `19.2.25` with 11 advisories. Four of those direct package records have severity high and three moderate according to the captured npm audit output. These counts describe the current graph, not the risk or audit result of a future lockfile.
- Current project configuration is a standalone browser SPA with lazy `loadComponent`, Angular Signals/computed forecast state, LocalStorage persistence, JSON/CSV export, Chart.js through `ng2-charts`, Zone.js polyfills, Karma/Jasmine and Playwright. No SSR/hydration configuration or IndexedDB implementation was found.

## Claims requiring correction or qualification

1. **“Angular 22 fixes the audit” is not yet demonstrated.** The listed GHSA fixed thresholds show the candidate framework package versions are later than the fixes for all applicable advisories. Only a fresh `npm audit --omit=dev` against the generated target lockfile, after peer validation and clean `npm ci`, can establish whether the whole production graph is clean. Do not equate advisory coverage with a clean audit.
2. **The audit’s proposed `22.3.2` is not a same-version pin for every Angular package.** Npm registry lookups returned 404 for CLI/build `22.3.2`; stable metadata showed CLI/build/CDK `22.3.0`. Those are not inherently incompatible: their verified peers accept Angular `^22.0.0`, and core `22.3.2` requires compiler `22.3.2`. Pin package families according to exact peer metadata, not one shared patch number.
3. **The XSRF table’s “all 22.x” wording was inaccurate.** `GHSA-jfgx-762w-99vr` lists vulnerable Angular 20 versions `<20.3.34` and Angular 21 versions `<21.0.3`; Angular 22 is not listed as an affected range. The Phase 6.2 runbook now states this precise scope and retains the 20.3.34/21.0.3 thresholds without inventing a fixed 22 patch.
4. **Latest supported targets change over time.** Registry snapshots on this review date showed Angular core `20.3.36`, `21.2.27`, `22.3.2`; CLI/build versions through `20.3.43`, `21.2.32`, and `22.3.0`. The original plan’s statement about version availability was directionally prudent, but its exact values are snapshots, not permanent recommendations.
5. **Compatibility is an intersection, not just the Angular framework peer range.** Angular 21 compiler-cli `21.2.27` metadata permits TypeScript `<6.1`, but its build-angular `21.2.32` peer and Angular’s official compatibility table require `<6.0`; therefore use TypeScript 5.9.x at that stage. Resolve the narrowest bound across framework, compiler, CLI/build and official Angular table.
6. **The chart accessibility gate is not yet satisfied by evidence.** The chart component supplies `aria-label`s and short text summaries, but there is no complete data table in `forecast-visualizations.component.html`. The release plan should require equivalent, screen-reader-accessible chart data (or an accessible table) and actual keyboard/screen-reader review, not only chart labels.
7. **Do not conflate Angular 21 defaults with migration behavior for this existing app.** Angular’s v21 announcement says new applications use zoneless automatically and existing applications should follow the migration instructions. The current project explicitly loads Zone.js and zone testing; preserve that working setup unless a deliberate zoneless migration is approved and its compatibility/tests are separately reviewed. Angular 22’s OnPush default is likewise announced for new applications; verify existing component semantics rather than applying a blanket change.

## Missing or sharpened implementation requirements

- Capture a reproducible baseline and exact npm/Node versions from a clean committed tree before package edits; prior test/build evidence is historical and does not substitute for the baseline run.
- Split each stage into reviewed commits inside one dedicated migration branch (or stage branches with a clear merge policy). Preserve a known-good commit and matching lockfile for each major; a branch alone is not a rollback point.
- Keep `package.json` and `package-lock.json` in sync through npm/Angular tooling. At each checkpoint run clean `npm ci`, `npm ls` with no invalid peers, save the audit JSON, and inspect lockfile diffs; never hand-patch a generated lockfile to bypass peer constraints.
- Check the exact advisory minimums for the selected minor/patch, then check every direct and transitive runtime dependency. The seven audited direct packages include inherited/dependency-path findings; the underlying affected vulnerable code is in common/compiler/core/router. Coordinate all installed Angular runtime packages rather than patching only those four.
- For Angular 22 on Node 22, set a precise `22.22.3` minimum in `.nvmrc`, `engines`, and CI’s actual Node setup. The current `.nvmrc` value `22` and `engines >=22.0.0 <23.0.0` admit unsupported lower Node 22 versions for Angular 22.
- Angular 21’s new-project defaults do not require a silent test-runner or change-detection rewrite in this existing app. Angular’s v21 announcement directs existing apps to migration instructions for zoneless; keep explicit Zone.js and Karma/Jasmine unless that separate change is deliberately approved. Confirm actual schematic output and run tests using the selected builder.
- The app exports JSON but has no JSON import feature. Do not add an import migration task unless import is separately required. Continue validating persisted LocalStorage data; it is not IndexedDB.
- Add a chart data-table/equivalent requirement and review browser lifecycle behavior through `ng2-charts` (which owns chart directive lifecycle) after any wrapper update.

## Recommended sequence and branch/rollback strategy

1. Obtain explicit migration approval, create a dedicated branch from a clean, known-good commit, and tag or record that baseline. Run baseline `npm ci`, `npm ls`, full production audit JSON, unit/component suite, Playwright, production build and bundle-size capture on an Angular-19-supported Node 22 patch.
2. On the same branch, commit the reviewed 19→20 upgrade as a distinct checkpoint. Use the official selected update guide and `ng update` schematics; align the complete Angular family, CLI/build and CDK from exact registry peers. Keep Angular 20 TypeScript inside the exact minor range (for 20.3, `>=5.8 <6.0`; selecting 5.9 is valid). Run the full gate before proceeding.
3. Commit 20→21 separately. Use TypeScript 5.9.x because the official Angular table and build peer require `>=5.9 <6.0`. Preserve existing Zone.js/Karma unless the schematic or app diagnostics establish a necessary change. Run the same full gate.
4. Commit 21→22 separately. Use framework/compiler candidates `22.3.2`, CLI/build/CDK candidates `22.3.0` (subject to revalidation), TypeScript `6.0.x`, and Node `>=22.22.3 <23` if retaining Node 22. Validate the chart wrapper (v8 peers declare Angular >=19; v11 peers declare Angular >=22) and choose an actual tested version; do not force peer resolution.
5. At any failed peer, audit, test, accessibility, bundle or build gate, stop. Roll back by reverting the entire stage commit (or checking out its known-good parent), including the matching manifest and lockfile, then prove restoration with clean `npm ci`, `npm ls`, tests and build. Never mix versions into a partially migrated lockfile.

**Direct migration:** not recommended. Angular’s official release guidance allows only one major at a time; skipping intermediates also skips supported schematics and makes regression attribution/rollback materially harder. A single dedicated branch is appropriate, provided each major is isolated in its own reviewed commit and fully gated before the next.

## Project-specific migration risks and gates

- **Signals/computed forecasts:** preserve pure calculator boundaries and verify signal updates after each toolchain stage. No reason for a state-management rewrite.
- **Lazy router:** keep the current lazy standalone route. Test deep-link refresh and browser navigation after each stage. The two router advisories are SSR-specific, but Angular packages should still be moved to fixed releases.
- **LocalStorage/restore:** test malformed JSON, outdated fields, invalid values, unavailable/full storage and reload restoration. No IndexedDB path is present.
- **Exports:** retain CSV formula mitigation and test formula prefixes, leading whitespace/control characters, quotes and delimiters. JSON export exists; JSON import does not.
- **Charts:** run chart rendering/update/destruction smoke tests and verify chart data remains correct with the selected wrapper. Keep the existing accessible text summaries and add an equivalent complete data table/text alternative.
- **Budget/tests:** preserve the existing Karma/Jasmine and Playwright flows unless an actual incompatibility demands change. Compare reproducible initial/lazy bundle output against the baseline (historical initial raw 249.06 kB) and current `angular.json` budgets.
- **Security:** the SSR and hydration context reduces exploitability for this browser-only app for some findings, but does not erase the framework audit finding or justify remaining on unsupported Angular 19.

## Final recommendation

**APPROVE WITH CONDITIONS** for the *assessment’s staged migration direction*, after the compatibility and security caveats in these review documents are adopted. Do not approve dependency edits on the strength of the plan alone: separately authorize implementation, re-query exact package metadata, perform each adjacent-major stage with its gates, and require a final lockfile-backed `npm audit --omit=dev` exit 0 without force, suppression or unverified overrides. The current release remains **NO-GO**.

## Evidence sources (reviewed 2026-12-06)

- [Angular version compatibility](https://angular.dev/reference/versions)
- [Angular versioning, support and update policy](https://angular.dev/reference/releases)
- [Announcing Angular v21](https://blog.angular.dev/announcing-angular-v21-57946c34f14b)
- [Announcing Angular v22](https://blog.angular.dev/announcing-angular-v22-c52bb83a4664)
- [Angular update guide](https://angular.dev/update-guide)
- [Angular zoneless guide](https://angular.dev/guide/zoneless)
- [Angular build-system migration](https://angular.dev/tools/cli/build-system-migration)
- Npm registry metadata for exact packages listed in `ANGULAR-DEPENDENCY-COMPATIBILITY.md`.
- GitHub Advisory Database entries and fixed ranges listed in `SECURITY-ADVISORY-VERIFICATION.md`.
- Project evidence: `package.json`, `package-lock.json`, `angular.json`, `playwright.config.ts`, `src/app/app.routes.ts`, `src/app/features/delivery-simulator/application/scenario.store.ts`, `src/app/features/delivery-simulator/data-access/scenario.repository.ts`, `src/app/features/delivery-simulator/data-access/export.service.ts`, and `src/app/features/delivery-simulator/components/forecast-visualizations/forecast-visualizations.component.{ts,html}`.