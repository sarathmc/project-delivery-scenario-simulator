# Phase 13.1 — Angular Security Remediation Feasibility Report

**Assessment date:** 2026-12-09  
**Decision:** Angular 19 in-major remediation is not demonstrated; continue development only as a temporary, non-production baseline. **Production release: NO-GO.**  
**Scope:** Read-only dependency/security assessment. No Angular migration or dependency remediation was performed.

## Executive summary

A fresh production audit of the existing lockfile under the project's declared Node.js/npm toolchain (Node `22.23.5`, npm `10.9.9`) exited `1` with **7 vulnerable direct Angular package records: 4 high, 3 moderate, 0 critical**, covering **11 distinct GitHub Security Advisories (GHSAs)**. The same record count and severity distribution were previously observed under Node `26.13.1`/npm `11.20.0`.

The audit result alone is not proof that no Angular 19 patch exists. To test that question independently, the advisory records and current Angular package publication metadata were checked. Each of the 11 GHSA records lists Angular versions through `19.2.25` as affected and lists no fixed Angular 19 version. npm's published `@angular/core`, `@angular/common`, `@angular/compiler`, and `@angular/router` versions for major 19 end at `19.2.25`; queries for `19.2.26` return `E404`. Related affected framework packages and `@angular/compiler-cli` likewise have no `19.2.26` publication. The available evidence therefore establishes **no patched Angular 19 package version as of this assessment**; it does not prove that Angular could never publish a backport later.

The project's current Angular 19 packages are version/peer aligned, and Node 22.23.5, TypeScript 5.7.3, RxJS 7.8.2, and Zone.js 0.15.1 fit the recorded Angular 19.2 compatibility constraints. This consistency does not make the versions secure. npm's suggested fixes cross major boundaries and do not constitute a safe individual-package patch. The router-advisory discrepancy with CI run `47920029787` persists: this Node 22/npm 10 audit includes both router GHSAs, while the saved CI log lists nine IDs. The historical CI result cannot be reconstructed fully because its raw audit JSON was not retained.

The application may continue **non-production development** on the required Angular 19 baseline with explicit risk acceptance and compensating controls, but it must not be represented as secure or released to production. No migration to Angular 20, 21, or 22 is recommended or performed in this report.

## Evidence labels and repository baseline

- **Project/command evidence:** inspected manifests, lockfile-backed `npm ls`, audit output, and source/configuration searches.
- **Advisory evidence:** GitHub Security Advisory records queried on 2026-12-09. The GHSA records include the vulnerable version ranges and patched release thresholds by affected Angular line.
- **Published-package evidence:** read-only npm registry queries on 2026-12-09. Registry availability is a point-in-time observation, not a guarantee of future publication.
- **Interpretation:** deployment applicability depends on the application's configuration and input paths; lack of an observed exploit precondition does not remove a dependency audit finding.

Repository state before this report was created: branch `main`, `HEAD` `f6fdb76a78c2c9391de15a374ab45e014520eac3`, no staged files, five pre-existing modified Markdown files, and 18 pre-existing untracked reports. `package.json` and `package-lock.json` had no diff. Those existing changes were preserved. This report is the only file added for this continuation.

## Node 22 verification

The existing portable Node runtime was used by prepending its directory to the current PowerShell process's `PATH`; no system runtime or project files were changed.

Commands executed:

```text
node --version
npm --version
npm ls --depth=0
npm audit --omit=dev --json
```

| Check | Result |
|---|---|
| Node | `v22.23.5` |
| npm | `10.9.9` |
| `npm ls --depth=0` | Passed; the installed top-level dependency tree is consistent. |
| Production audit | Exited `1`; 7 records: 4 high, 3 moderate, 0 low, 0 critical. |
| Vulnerable Angular 19 resolution | All seven affected direct records resolve to `19.2.25`; npm advisory range is `<=19.2.25`. |
| Advisory IDs | All 11 are present, including both router advisories. |

The audit is a read-only registry audit using the existing lockfile. No `npm install`, `npm update`, `npm audit fix`, migration command, test, or build was run for this assessment. The production-only audit does not establish the security status of development dependencies.

## Comparison with previous audits

| Evidence | Runtime | Audit result | Advisory set / interpretation |
|---|---|---|---|
| Previous local audit | Node `26.13.1`, npm `11.20.0` | 7 Angular records; 4 high, 3 moderate; exit `1` | 11 IDs, including both router GHSAs. |
| This reassessment | Node `22.23.5`, npm `10.9.9` | 7 Angular records; 4 high, 3 moderate; exit `1` | Same 11 IDs and vulnerable package ranges. |
| GitHub Actions run `47920029787` (Dec 7, 2026) | Node `22.23.5`, npm `10.9.9` | 7 records; 4 high, 3 moderate; failed audit check | Saved log lists 9 IDs and omits `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7`. |

The new Node 22 audit demonstrates that the two router advisories are still present and that merely using the CI runtime/client versions does not reproduce the earlier omission. Both GHSA records' publication dates precede the CI run (`GHSA-ff3f-86qr-9cv3`: 2026-09-30; `GHSA-62vg-58rm-qff7`: 2026-10-20). The cause remains **unresolved**: possible explanations include a difference in the audit-service/registry advisory snapshot at the time or incomplete/log-formatted CI output. The raw CI audit JSON and contemporaneous advisory response are unavailable, so neither explanation is proven. Absence from the saved CI output is not remediation evidence.

## Confirmed vulnerability inventory

All seven records are direct dependencies in `package.json`; the package graph also exposes inherited Angular dependency paths. npm reported no separate non-Angular production vulnerability record.

| Direct audit record | Locked version | npm severity | Advisory IDs represented in its `via` data |
|---|---:|---|---|
| `@angular/common` | `19.2.25` | High | `GHSA-48r7-hpm6-gfxm`, `GHSA-39pv-4j6c-2g6v`, `GHSA-jhpw-976m-542j`, `GHSA-p297-fm68-3q8c`, `GHSA-jfgx-762w-99vr` |
| `@angular/compiler` | `19.2.25` | High | `GHSA-58w9-8g37-x9v5`, `GHSA-jj27-h5hq-8x99`, `GHSA-hh8m-fm6v-7cvg` |
| `@angular/core` | `19.2.25` | High | `GHSA-rgjc-h3x7-9mwg`, `GHSA-jj27-h5hq-8x99`, `GHSA-hh8m-fm6v-7cvg` |
| `@angular/forms` | `19.2.25` | Moderate | Inherited Angular common/core/platform-browser vulnerability paths; not a separate GHSA implementation finding. |
| `@angular/platform-browser` | `19.2.25` | Moderate | Inherited Angular common/core vulnerability paths; not a separate GHSA implementation finding. |
| `@angular/platform-browser-dynamic` | `19.2.25` | Moderate | Inherited common/compiler/core/platform-browser paths; not a separate GHSA implementation finding. |
| `@angular/router` | `19.2.25` | High | `GHSA-ff3f-86qr-9cv3`, `GHSA-62vg-58rm-qff7` |

### Advisory-by-advisory evidence

For all records below, the GitHub Advisory Database lists `<=19.2.25` as affected and **does not list a patched Angular 19 release**. “First fixed” versions below are the GHSA's patched thresholds for the stated later major lines, not migration recommendations or proof that this project's target graph is safe.

| GHSA (severity) | Affected package(s) and issue | Angular 19 | First fixed Angular 20 / 21 / 22 versions |
|---|---|---|---|
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) (high) | `@angular/common` — `formatDate`/`DatePipe` resource exhaustion | `<=19.2.25`; no 19.x fix listed | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v) (high) | `@angular/common` — transfer-cache key collision | `<=19.2.25`; no 19.x fix listed | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j) (high) | `@angular/common` — `HttpTransferCache` key ambiguity/state poisoning | `<=19.2.25`; no 19.x fix listed | `20.3.27` / `21.2.19` / `22.0.2` |
| [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c) (moderate) | `@angular/common` — transfer-cache information leak with `withRequestsMadeViaParent` | `<=19.2.25`; no 19.x fix listed | `20.3.28` / `21.2.20` / `22.1.1` |
| [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr) (moderate) | `@angular/common` — XSRF token leakage from URL parsing disagreement | `<=19.2.25`; no 19.x fix listed | `20.3.34` / `21.0.3` / Angular 22 not listed as affected |
| [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5) (moderate) | `@angular/compiler` — two-way property-binding sanitization bypass | `<=19.2.25`; no 19.x fix listed | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99) (high) | `@angular/compiler`, `@angular/core` — i18n event-handler attribute XSS | `<=19.2.25`; no 19.x fix listed | `20.3.27` / `21.2.19` / `22.0.1` |
| [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg) (moderate) | `@angular/compiler`, `@angular/core` — directive host-binding sanitization bypass | `<=19.2.25`; no 19.x fix listed | `20.3.28` / `21.2.20` / `22.1.0` |
| [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg) (high) | `@angular/core` — hydration-state DOM clobbering/cache poisoning | `<=19.2.25`; no 19.x fix listed | `20.3.25` / `21.2.17` / `22.0.1` |
| [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3) (high) | `@angular/router` — SSR denial of service via numeric matrix parameters | `<=19.2.25`; no 19.x fix listed | `20.3.32` / `21.2.24` / `22.2.0` |
| [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7) (high) | `@angular/router` — SSR denial of service via unmatched empty-path outlet | `<=19.2.25`; no 19.x fix listed | `20.3.33` / `21.2.25` / `22.2.1` |

The vulnerability descriptions, affected ranges, and patched thresholds were verified from the 11 linked GitHub Advisory Database records on 2026-12-09. For each identifier, GitHub's advisory API returned an upstream `repository_advisory_url` under `angular/angular` (for example, [Angular's GHSA-48r7-hpm6-gfxm record](https://github.com/angular/angular/security/advisories/GHSA-48r7-hpm6-gfxm)); GitHub labels some records `medium`, corresponding to npm's `moderate` label. The installed framework's release/version evidence was separately checked against Angular's official [release/support policy](https://angular.dev/reference/releases), the official [version compatibility table](https://angular.dev/reference/versions), Angular's [19.2.25 release tag](https://github.com/angular/angular/releases/tag/19.2.25), and current npm registry version metadata (see sources below).

## Angular 19 patch availability and dependency compatibility

### Published Angular 19 versions

Read-only npm registry queries on 2026-12-09 produced:

| Package family | Latest published 19.x version observed | `19.2.26` available? |
|---|---:|---|
| `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/router`, `@angular/compiler-cli` | `19.2.25` | No; registry returned `E404` for the queried version. |
| `@angular/cli`, `@angular-devkit/build-angular` | `19.2.27` | Yes, for these tooling packages only; this does not patch the vulnerable framework packages. |
| `@angular/cdk` | `19.2.19` | No `19.2.26` package; CDK patch numbering is independent. |

The registry's complete `@angular/core@19` version list, and separate `@angular/common@19`, `@angular/compiler@19`, and `@angular/router@19` lists, ended at `19.2.25`. The query for `@angular/core@19.2.26` and the same query for each affected framework/compiler package returned `E404`. This independently supports the GHSA records' absence of an Angular 19 patch. It also confirms why npm's `fixAvailable` field alone was not treated as conclusive.

### Current graph and proposed audit fixes

The Node 22 `npm ls --depth=0` output confirms the current lock graph: Angular runtime/compiler packages `19.2.25`, CLI/build `19.2.27`, CDK `19.2.19`, TypeScript `5.7.3`, RxJS `7.8.2`, and Zone.js `0.15.1`. Read-only package metadata confirms `@angular/core@19.2.25` accepts RxJS `^6.5.3 || ^7.4.0` and Zone.js `~0.15.0`, while `@angular/compiler-cli@19.2.25` requires TypeScript `>=5.5 <5.9` and compiler exactly `19.2.25`. CDK `19.2.19` peers on Angular core/common `^19 || ^20` and RxJS `^6.5.3 || ^7.4.0`. The existing versions therefore form an aligned, compatible Angular 19 graph; compatibility is not remediation.

The audit currently suggests `22.3.2` for six of the seven direct audit records and `20.0.7` for `@angular/platform-browser-dynamic`. These are major-version suggestions, not independent package fixes:

- Framework packages at `22.3.2` have exact same-version Angular peer requirements across core/common/compiler/forms/platform-browser/platform-browser-dynamic/router. The related CLI, build-angular, and CDK candidates are `22.3.0`, with Node `^22.22.3 || ^24.15.0 || >=26.0.0` and TypeScript `>=6.0 <6.1` constraints for the CLI/build path. A set of only a subset of `22.3.2` package upgrades would not be a valid peer-aligned framework transition.
- `@angular/platform-browser-dynamic@20.0.7` requires `@angular/core`, `@angular/common`, `@angular/compiler`, and `@angular/platform-browser` all exactly `20.0.7`; it cannot be applied alone to the Angular 19 graph. It also points at a different major than the other audit recommendations and is not an allowed remediation in this task.
- No patched Angular 19 package candidate exists to peer-check. Do not invent `19.2.26` or apply overrides to create one.

The current Angular compatibility ranges are documented at Angular's [official compatibility table](https://angular.dev/reference/versions). They permit the current Node 22, TypeScript 5.7, and RxJS 7 versions for Angular 19. The official releases page states that versions 2 through 19 are no longer supported. Thus a still-compatible build runtime does not mean the framework line is receiving fixes.

## Application applicability observations

The repository is a browser-only SPA: `package.json` does not declare `@angular/ssr` or `@angular/platform-server`, `npm ls` does not show them installed, and source/configuration searches found no SSR bootstrap, hydration, `HttpTransferCache`, or `withRequestsMadeViaParent` use. The lockfile contains optional peer metadata for Angular server packages; that is not evidence that these packages are installed or that the app runs SSR.

The templates use Angular `DatePipe` with a fixed `mediumDate` format, not an attacker-controlled format string. This is relevant to the specific precondition in `GHSA-48r7-hpm6-gfxm`, but does not clear the package finding or assess every future/alternate execution path. The SSR-specific router and transfer-cache advisories have no observed SSR exposure in this application configuration; this reduces their apparent application-specific exposure, but does not erase the audit result or establish safety against other advisories. No exploitability test was performed.

## Recommended Angular 19 security strategy

1. Keep Angular 19 as the framework baseline as required, without trying to fabricate an in-major patch, applying audit overrides, or selectively applying npm's major-version suggestions.
2. Limit use of this baseline to controlled, non-production development while the security decision remains open. Do not describe the application as secure or production-ready.
3. Keep the Node 22.23.5/npm 10.9.9 validation path available and repeat the unsuppressed `npm audit --omit=dev` as part of normal security review; retain the complete JSON output for future comparisons.
4. Preserve safe framework usage: keep date formats static/validated, do not introduce SSR/hydration or transfer-cache behavior without a separate security review, and continue normal Angular template sanitization practices. These are compensating controls, not vulnerability fixes.
5. Escalate the unsupported Angular 19 status and missing patches to the project owner/security decision-maker. Reassess only when Angular publishes a verifiable Angular 19 backport or the owner separately authorizes an approved framework strategy. Any eventual candidate requires a coordinated package family, valid peers, a clean lockfile install, regression tests, and a fresh audit.

### Can development continue?

**Yes, conditionally, for non-production work only.** This is a risk-management recommendation, not a declaration that Angular 19 is safe. Continue only with explicit acknowledgement that the line is unsupported and has known high/moderate production dependency findings. Avoid deployment, public exposure, or any expansion to SSR while unresolved. If organizational policy forbids development against known-vulnerable unsupported dependencies, pause development pending the owner's decision.

## Limitations

- Advisory and package registry responses are point-in-time data checked 2026-12-09; repeat before any future remediation decision.
- The exact historical audit response from CI run `47920029787` was not retained. The two-advisory discrepancy is therefore unresolved even though both IDs are present in the new audit and predate that run.
- `npm audit --omit=dev` excludes development dependencies. No claim is made about the full development dependency tree.
- No package installation, migration, test, build, accessibility review, or exploitability test was run. Historical test/build evidence is not a result of this assessment.
- A GHSA patched threshold in Angular 20/21/22 is package-level fix evidence only; it is not an endorsement of those targets, a claim of package graph validity, or authorization to migrate.

## Sources

- Angular official [release and support policy](https://angular.dev/reference/releases), [version compatibility](https://angular.dev/reference/versions), and Angular repository [19.2.25 release tag](https://github.com/angular/angular/releases/tag/19.2.25).
- GitHub Advisory Database: [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm), [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v), [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j), [GHSA-p297-fm68-3q8c](https://github.com/advisories/GHSA-p297-fm68-3q8c), [GHSA-jfgx-762w-99vr](https://github.com/advisories/GHSA-jfgx-762w-99vr), [GHSA-58w9-8g37-x9v5](https://github.com/advisories/GHSA-58w9-8g37-x9v5), [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99), [GHSA-hh8m-fm6v-7cvg](https://github.com/advisories/GHSA-hh8m-fm6v-7cvg), [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg), [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3), and [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7); records retrieved from GitHub's advisory API on 2026-12-09.
- npm registry version and peer metadata queried read-only with `npm view` on 2026-12-09, including `@angular/core@19`, affected Angular framework packages at `19.2.26`, current `19.2.25` framework/compiler packages, CDK `19.2.19`, and the audit-suggested `20.0.7` / `22.3.2` package family. Example registry endpoints: [@angular/core](https://registry.npmjs.org/@angular/core), [@angular/common](https://registry.npmjs.org/@angular/common), and [@angular/compiler](https://registry.npmjs.org/@angular/compiler).
- Project evidence: `package.json`, `package-lock.json`, `.nvmrc`, `.github/workflows/ci.yml`, `PHASE-11-1-ANGULAR-SECURITY-REASSESSMENT.md`, and `PHASE-10-6-REMOTE-CI-VALIDATION-REPORT.md`.

## Final recommendation

**Angular 19 remains the required project baseline, but package-only Angular 19 security remediation is not currently feasible on the verified evidence.** Continue only with controlled non-production development and explicit risk acceptance; keep production **NO-GO** until all applicable production findings are demonstrably resolved and the final lockfile-backed production audit and release gates pass. No migration to Angular 20, 21, or 22 is authorized or recommended here.

No source code, dependency, manifest, lockfile, CI, existing report, Git history, or GitHub setting was changed. This report is the only project file created for this continuation.