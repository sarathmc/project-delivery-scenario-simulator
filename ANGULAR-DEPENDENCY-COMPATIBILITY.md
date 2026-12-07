# Angular Dependency Compatibility Review

**Evidence date:** 2026-12-06. Registry and compatibility data must be refreshed before implementation.

## Official framework compatibility

| Angular line | Node.js | TypeScript | RxJS | Status / stage constraint |
| --- | --- | --- | --- | --- |
| 19.2.x | `^18.19.1 || ^20.11.1 || ^22.0.0` | `>=5.5.0 <5.9.0` | `^6.5.3 || ^7.4.0` | Unsupported/historical; current resolved Node 22.23.5, TS 5.7.3 and RxJS 7.8.2 fit. |
| 20.0.x / 20.1.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.8.0 <5.9.0` | `^6.5.3 || ^7.4.0` | TS 5.8.x required if landing on 20.0/20.1. |
| 20.2.x / 20.3.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.8.0 <6.0.0` | `^6.5.3 || ^7.4.0` | TS 5.8.x or 5.9.x is allowed by the official table; selected tooling peer must also allow it. |
| 21.0.x / 21.1.x / 21.2.x | `^20.19.0 || ^22.12.0 || ^24.0.0` | `>=5.9.0 <6.0.0` | `^6.5.3 || ^7.4.0` | Use TS 5.9.x, not TS 6.0, due to build peer/table upper bound. |
| 22.0.x | `^22.22.3 || ^24.15.0 || ^26.0.0` | `>=6.0.0 <6.1.0` | `^6.5.3 || ^7.4.0` | For Node 22-only policy enforce `>=22.22.3 <23.0.0`; candidate TypeScript `6.0.3` fits. |

The official page groups framework majors/minors and does not prescribe identical patch numbers for CLI/build/CDK. The candidate exact versions below were registry-checked on the evidence date; choose the then-current compatible supported patches at implementation time.

## Package-level compatibility matrix

`Current` means project declaration and lock resolution reviewed in `package.json`/`package-lock.json` or package-tree evidence. `Candidates` are registry observations, not an instruction to install them without approval. Framework versions listed on the same row are coordinated targets, with each exact package’s peer contract still controlling.

| Package | Current resolved | Angular 20 candidate | Angular 21 candidate | Angular 22 candidate | Verified constraint / decision |
| --- | --- | --- | --- | --- | --- |
| `@angular/core` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Core 22.3.2 peers `@angular/compiler` exactly `22.3.2`, RxJS `^6.5.3 || ^7.4.0`, Zone.js `~0.15.0 || ~0.16.0`; Node `^22.22.3 || ^24.15.0 || >=26.0.0`. |
| `@angular/common` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Common peer requires the corresponding exact `@angular/core` version. |
| `@angular/compiler` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Core and compiler must align; compiler-cli metadata requires the corresponding compiler version. |
| `@angular/compiler-cli` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | TS peer for 20.3.36 `>=5.8 <6.0`; 21.2.27 `>=5.9 <6.1` but build/table tighten to `<6.0`; 22.3.2 `>=6.0 <6.1`. |
| `@angular/forms` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Keep in the aligned Angular runtime family; verify exact peer metadata and existing form behavior after each stage. |
| `@angular/cli` | `19.2.27` | `20.3.43` | `21.2.32` | `22.3.0` | CLI patch releases need not match framework/compiler patch releases. Angular 22 CLI engine requires Node `^22.22.3 || ^24.15.0 || >=26.0.0`. |
| `@angular-devkit/build-angular` | `19.2.27` | `20.3.43` | `21.2.32` | `22.3.0` | Peer requires TS `>=5.8 <6.0` on 20.3, `>=5.9 <6.0` on 21.2, `>=6.0 <6.1` on 22.3; Angular 22 peers accept Angular `^22.0.0`. Karma peer `^6.3.0` (optional) is satisfied by current Karma 6.4.4. |
| `@angular/platform-browser` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Exact peer on core/common/compiler for 22.3.2; align with framework set. |
| `@angular/platform-browser-dynamic` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Exact peers on Angular core/common/compiler/platform-browser 22.3.2. Audit’s isolated suggested 20.0.7 is not a safe package-family target. |
| `@angular/router` | `19.2.25` | `20.3.36` | `21.2.27` | `22.3.2` | Router peers on core/common/platform-browser exact 22.3.2; keeps existing lazy routing pattern. |
| `@angular/cdk` | `19.2.19` | `20.2.14` | `21.2.14` | `22.3.0` | CDK 20.2.14 peers on core/common `^20.0.0 || ^21.0.0`; CDK 21.2.14 peers on core/common/platform-browser `^21.0.0 || ^22.0.0`; CDK 22.3.0 peers on core/common/forms/platform-browser `^22.0.0 || ^23.0.0`. All accept RxJS `^6.5.3 || ^7.4.0`. Validate CDK against actual app imports. |
| `typescript` | `5.7.3` | 5.8.x or 5.9.x on Angular 20.3; exact peer intersection | `5.9.x` | `6.0.3` | Angular compatibility constraints above; `6.0.3` was confirmed published on 2026-12-06. Do not use the compiler-cli peer in isolation from build-angular and official table. |
| `rxjs` | `7.8.2` | `7.8.2` is in official range | `7.8.2` is in official range | `7.8.2` is in official range | Also accepted by core, CDK and ng2-charts candidate peers. No upgrade indicated by current peer data. |
| `zone.js` | `0.15.1` | Recheck target core peer | Recheck target core peer | Core 22.3.2 accepts `~0.15.0 || ~0.16.0` | Current 0.15.1 is within Angular 22 core peer. Existing app explicitly loads Zone.js; retain unless an intentional zoneless migration is approved and tested. |
| `ng2-charts` | `8.0.0` | v8 peer accepts Angular `>=19.0.0` | v8 peer accepts Angular `>=19.0.0` | v8 declares Angular `>=19.0.0`; v11 declares `>=22.0.0` | v8 peers accept RxJS `^6.5.3 || ^7.4.0`, Chart.js `^3.4.0 || ^4.0.0`, and CDK/core/common/platform-browser >=19. v11 is explicit Angular 22-compatible candidate. Compile/render tests required; peer range alone is not runtime proof. |
| `chart.js` | `4.6.2` | `4.6.2` | `4.6.2` | `4.6.2` | In ng2-charts v8/v11 peer range `^4.0.0`; preserve and test registered controllers/elements, updates and accessible equivalents. |
| `@angular-devkit/build-angular:karma` builder | Angular 19.2.27 builder | Builder package target above | Builder package target above | `22.3.0` has optional Karma peer `^6.3.0` | Existing `angular.json` test builder is a supported candidate. Do not migrate runner just because new projects use another default. |
| `karma` | `6.4.4` | `6.4.4` satisfies `^6.3.0` | Same | Same | Verify full builder's peers and current launcher/plugins on the target install. |
| Jasmine/Karma packages | `jasmine-core 5.6.0`; `@types/jasmine 5.1.15`; `karma 6.4.4`; `karma-chrome-launcher 3.2.0`; `karma-coverage 2.2.1`; `karma-jasmine 5.1.0`; `karma-jasmine-html-reporter 2.1.0` | Retain initially | Retain initially | Retain initially | Build-angular 22.3.0 accepts optional Karma `^6.3.0`; no Angular peer contract was established for Jasmine packages. Run the existing full unit suite and validate all test plugins/configuration at target. |
| `@playwright/test` | `1.65.2` | `1.65.2` | `1.65.2` | `1.65.2` | Package engines says Node `>=20`; current Playwright docs system requirements say latest Node 22/24/26. It is an E2E tool independent of Angular builder; preserve browser install and Chrome channel checks in CI. |

### Candidate exact peer evidence

- `@angular/core@22.3.2`: Node `^22.22.3 || ^24.15.0 || >=26.0.0`; peers RxJS `^6.5.3 || ^7.4.0`, Zone.js `~0.15.0 || ~0.16.0`, compiler exactly `22.3.2`.
- `@angular/core@20.3.36` and `@angular/core@21.2.27`: both require Node `^20.19.0 || ^22.12.0 || >=24.0.0`; core 20.3.36 peers Zone.js `~0.15.0`, while core 21.2.27 accepts `~0.15.0 || ~0.16.0`.
- `@angular/compiler-cli@22.3.2`: compiler exactly `22.3.2`, TypeScript `>=6.0 <6.1`, Angular 22 Node engine as above.
- `@angular-devkit/build-angular@22.3.0`: Angular package peers `^22.0.0`, TypeScript `>=6.0 <6.1`, Node `^22.22.3 || ^24.15.0 || >=26.0.0`, Karma `^6.3.0` (optional peer).
- `@angular/cdk@22.3.0`: Angular framework peers `^22.0.0 || ^23.0.0`, RxJS `^6.5.3 || ^7.4.0`.
- `@angular/cdk@20.2.14` and `@angular/cdk@21.2.14`: peers were verified against the adjacent framework major ranges and RxJS 6.5.3/7.4+; CDK patch numbering does not mirror framework patch numbering.
- Candidate metadata rechecked on 2026-12-06 with `npm view <package>@<version> version peerDependencies engines`: Angular framework/compiler `22.3.2`, CLI/build/CDK `22.3.0`, TypeScript `6.0.3`, RxJS `7.8.2`, Zone.js `0.15.1`, Chart.js `4.6.2`, Karma `6.4.4`, `ng2-charts` `8.0.0`/`11.0.0`, and Playwright `1.65.2` are published at the queried versions. Package peer contracts are recorded above; these are dated candidates, not approved pins or proof of a clean install/audit.
- `ng2-charts@11.0.0`: Angular CDK/core/common/platform-browser `>=22.0.0`, RxJS `^6.5.3 || ^7.4.0`, Chart.js `^3.4.0 || ^4.0.0`.
- `@playwright/test@1.65.2` engine field is Node `>=20`, while current official Playwright setup docs recommend latest Node 22.x, 24.x or 26.x. Angular 22’s stricter Node floor governs this project.

### Builder and test-runner assessment

The app already uses `@angular-devkit/build-angular:application`, the CLI’s application builder, so the legacy browser-to-application builder migration is not a prerequisite. Preserve it unless official 21/22 schematics or a verified compatibility issue demand a migration. The existing Karma builder is also an optional peer of the 22.3.0 build package. Angular v21 announces zoneless-by-default for new apps and says existing apps should follow the dedicated migration instructions; Angular v22 announces OnPush-by-default for new apps. Do not silently remove this app’s Zone.js/test polyfills or change existing change-detection semantics. Likewise, do not replace Karma/Jasmine with Vitest as incidental upgrade work.

## Sources

- [Angular compatibility table](https://angular.dev/reference/versions)
- [Angular release and update policy](https://angular.dev/reference/releases)
- [Angular build-system migration](https://angular.dev/tools/cli/build-system-migration)
- [Announcing Angular v21](https://blog.angular.dev/announcing-angular-v21-57946c34f14b)
- [Announcing Angular v22](https://blog.angular.dev/announcing-angular-v22-c52bb83a4664)
- Npm registry metadata queried on 2026-12-06 for the exact packages/versions in the table: `npm view <package>@<version> version peerDependencies engines`.
- Project: `package.json`, `package-lock.json`, `angular.json`, `playwright.config.ts`.