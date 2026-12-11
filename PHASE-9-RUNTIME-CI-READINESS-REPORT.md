# Phase 9 — Runtime and CI Readiness Report

**Assessment date:** 2026-12-08  
**Status:** **READY WITH CONDITIONS**  
**Scope:** Read-only runtime, workflow, and migration-readiness inspection. No runtime switch, dependency installation, test/build run, workflow dispatch, or project configuration change was made.

> **Historical status note:** Findings below describe the read-only Phase 9 inspection before CI implementation. Subsequent implementation and verification evidence, including the first GitHub Actions run and the still-failing production audit, is recorded in `PHASE-10-CI-IMPLEMENTATION-REPORT.md`. Do not use this earlier report as the current workflow specification or as evidence that the final Phase 10 workflow has run remotely.

## Executive summary

The requested Node.js `22.23.5` runtime is available as a portable installation, but the active shell still resolves Node.js `26.13.1` and npm `11.20.0`. `.nvmrc` contains only `22`, so the current CI selection is a moving Node 22 target rather than the documented exact Node/npm pair.

GitHub reports the `CI` workflow as active, Actions enabled, and zero workflow runs. The checked-in workflow has push, pull-request, and manual triggers without branch filters; these facts do not reveal why no run was created. CI also installs Playwright Chromium while the Playwright configuration requests branded Chrome, omits Gitleaks, and includes a production audit that is expected to fail on the currently documented Angular 19 findings. These issues must be addressed or explicitly accepted before calling the pipeline ready.

## 1. Runtime inspection

### Verified facts

- `.nvmrc` contains `22` (major only).
- `package.json` declares Node `>=22.0.0 <23.0.0`; no npm version is declared.
- `package-lock.json` uses lockfile version `3`; its root package metadata repeats the same Node engine range and dependency declarations.
- Active shell: Node `v26.13.1`, npm `11.20.0`, executable `C:\Program Files\nodejs\node.exe`. This is not the documented Node 22 runtime and is outside the Angular 19 compatibility range recorded in the migration documents.
- A separate portable runtime is present at `[Local temporary runtime path redacted]`. Direct, read-only version checks returned Node `v22.23.5` and npm `10.9.9`.
- No `nvm`, `nvs`, `fnm`, or `volta` command was found. The portable runtime was not placed on the active shell `PATH` by this inspection.
- The Angular migration compatibility assessment records Angular 19.2 as accepting Node `^18.19.1 || ^20.11.1 || ^22.0.0`, TypeScript `>=5.5.0 <5.9.0`, and RxJS `^6.5.3 || ^7.4.0`. Angular 19 is now unsupported/historical. Refresh the official compatibility table before migration execution.

### Recommendation

Use the already available portable Node 22 directory by temporarily prepending it to the current PowerShell process `PATH`; this does not change the machine-wide runtime. Confirm `node --version` and `npm --version` in the same shell before running any checks. For reproducible CI, pin the exact Node patch and npm version, and align `.nvmrc`, `package.json` engines, and workflow selection in a separately reviewed CI change. The existing `.nvmrc` and engines do not enforce Node `22.23.5` or npm `10.9.9`.

## 2. CI workflow inspection

### Verified facts

- Workflow: `.github/workflows/ci.yml`, named `CI`; GitHub lists it as **active** (workflow ID `444605506`).
- GitHub Actions repository permissions report `enabled: true` and `allowed_actions: all`.
- GitHub API run listing returned `total_count: 0`, `runs: []` at inspection time. No workflow result can be claimed.
- Triggers are `push`, `pull_request`, and `workflow_dispatch`, with no branch filters. Node is selected from `.nvmrc`; the job uses Ubuntu and runs `npm ci`, Playwright browser installation, unit tests, E2E, production build, and `npm audit --omit=dev`.
- The local baseline and `origin/main` were both verified at `a085818b20b673b592ce2088a391d26d874aca37`. The worktree had no staged or unstaged changes; `POST-PUSH-VERIFICATION-REPORT.md` is an existing untracked report.

### Why there are zero runs

The run count is verified, but the cause is **not established** by the available evidence. The workflow is active and repository Actions are enabled; its event configuration has no branch restriction. That rules out a current disabled-workflow state and obvious branch filters, but does not establish whether an eligible event was delivered after workflow registration, whether an earlier event was skipped, or whether another GitHub-side policy/event condition prevented creation. Do not infer a successful run or claim a specific cause. An owner-authorized manual dispatch or a normal subsequent push/PR event, followed by inspection of its run, is the direct way to obtain execution evidence.

### Workflow gaps to resolve

1. **Runtime is not exact:** `.nvmrc` is `22`, not `22.23.5`; npm is not checked or pinned.
2. **Browser mismatch:** the workflow installs Playwright `chromium`, while `playwright.config.ts` selects `channel: 'chrome'` for E2E. Align the installation and test browser choice, then verify both Karma `ChromeHeadless` and Playwright in the Linux runner.
3. **No Gitleaks check:** add a pinned, maintained Gitleaks CLI/action step that scans the committed candidate/history with redaction, fails on findings, and does not add suppressions. The existing recorded scan covered the 77 committed candidate files with zero findings; the full-tree historical cache scan has 193 previously triaged generated-copy detections and is not a zero-finding scan.
4. **Known audit failure:** `npm audit --omit=dev` is a real blocking gate. Existing evidence records seven vulnerable direct Angular package records across eleven advisories (four high, three moderate, zero critical). Do not mask, soften, or bypass it. A first CI run may therefore correctly conclude with a failing audit even if functional checks pass.

## 3. Recommended CI structure

Implement in an approved change after this assessment; no workflow changes are included here.

- **Runtime/install:** Ubuntu runner; exact Node `22.23.5` and npm `10.9.9`; print versions; `npm ci`; `npm ls` (and fail on invalid/missing peers).
- **Unit tests:** `npm test -- --watch=false --browsers=ChromeHeadless`.
- **Production build:** `npm run build`; retain build/bundle output or summary for review.
- **Playwright E2E:** install the same browser channel selected by the config and required OS dependencies; `npm run e2e`; retain Playwright trace/report artifacts on failure.
- **Dependency security:** `npm audit --omit=dev --json`; retain machine-readable evidence. Non-zero exit/findings remain blocking under the release gate; do not use `continue-on-error`, allowlists, audit suppression, or peer bypasses to manufacture green status.
- **Secret scanning:** pinned Gitleaks version/action; redact findings in logs; fail on committed secret findings and keep the existing cache triage evidence separate. Do not use blanket allowlists or treat ignored/generated location alone as proof of safety.
- **Reporting:** keep security audit and secret scan in jobs that can report independently of test/build failures, while making all required jobs status-checks for merge/release. Preserve the audit as red until remediation is verified.

## 4. Exact local validation commands

The following are command templates only; they were **not run** as a validation suite. In PowerShell, temporarily select the available runtime for the current process:

```powershell
$node22 = '[Local temporary runtime path redacted]' # Historical path redacted; replace with the local runtime directory before running.
$env:PATH = "$node22;$env:PATH"
node --version
npm --version
npm ci
npm ls
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
npx playwright install --with-deps chrome
npm run e2e
npm audit --omit=dev --json
gitleaks git --redact
```

Expected version output is `v22.23.5` and `10.9.9`. `npm audit --omit=dev --json` is expected to return a non-zero status while the Angular advisories remain; preserve its output and do not treat that expected failure as a clean audit. The Playwright install command above is a proposed match for the current `channel: 'chrome'` config; alternatively, change the configuration and install command together in the approved implementation. Gitleaks availability/version should be verified before running the final command; do not mistake the prior candidate scan result for a new scan.

## 5. Migration quality gates and rollback

Follow `ANGULAR-MIGRATION-PLAN.md`'s adjacent-major sequence; package candidates and compatibility evidence are dated and must be refreshed before each approved stage.

**Migration-plan drift:** `ANGULAR-MIGRATION-PLAN.md` Stage 0 (and its baseline gate table) still describes the project as not being a Git repository and blocks on discovering the correct checkout. That is stale: the current checkout and `origin/main` were both verified at `a085818b20b673b592ce2088a391d26d874aca37`. Before migration execution, update that historical blocker to preserve its original context while reflecting the verified current repository, and then re-run the clean-tree/baseline checks at execution time. This report does not modify the migration plan.

| Checkpoint | Required gates before advancing |
| --- | --- |
| Baseline | Explicit implementation approval; verified repository root, clean tree, branch and baseline commit; record exact Node/npm, package and lockfile hashes, dependency tree, audit JSON, tests, production build and bundle baseline. |
| Angular 19 → 20 | Official 19→20 update guide and exact peers; supported Node/TypeScript intersection; clean `npm ci`; valid `npm ls`; unit tests, Playwright, production build/budgets, accessibility/chart/export/restore checks; current audit reviewed and no unresolved high/critical issue under the migration gate. |
| Angular 20 → 21 | Repeat all gates after 20→21 schematics; verify TypeScript 5.9-compatible toolchain and Node range; inspect changes to Zone.js, testing and change-detection behavior without incidental rewrites. |
| Angular 21 → 22 | Repeat all gates; use fresh exact framework/CLI/build/CDK peers; TypeScript 6.0.x and Node 22 minimum `22.22.3` if Node 22 remains policy; validate chart wrapper, all app journeys, accessibility, production build/budgets, and final clean production audit. |
| Release close-out | Record exact package/lock versions and all evidence; no unresolved production advisories, invalid peers, failing tests/build/E2E, inaccessible chart data, unsafe dependency workaround, or undocumented compatibility assumption. Otherwise retain NO-GO. |

Before each major transition, preserve a reviewed, known-good commit/checkpoint with its matching manifest, lockfile, source/configuration and validation evidence. Stop immediately on failed validation, invalid peers, a security finding, or unsafe resolution requirement. Roll back only to the recorded known-good checkpoint using an explicitly approved and reviewed Git operation; then prove recovery with clean `npm ci`, `npm ls`, unit tests, E2E and production build. Do not use `--force`, `--legacy-peer-deps`, audit suppressions or speculative overrides. Keep the migration as the dedicated `chore/angular-22-migration` workstream recommended by the migration plan, after verifying the working tree and obtaining approval.

## 6. Outstanding risks and implementation sequence

1. Approve a CI-only implementation scope; keep Angular migration separate and unstarted.
2. Decide whether exact Node/npm reproducibility is required; if so, update the runtime selector, engines and workflow together to the verified versions.
3. Align Chrome installation/configuration and confirm the Linux runner can execute both Karma and Playwright.
4. Add pinned Gitleaks scanning and preserve redacted reports; retain the documented Angular cache-triage record without suppressing detections.
5. Dispatch or trigger the workflow only with owner authorization; inspect actual job logs and results. Expect the production audit gate to fail until approved Angular remediation is complete.
6. Only after CI behavior and migration gates are evidenced, seek separate migration approval and begin the documented 19→20→21→22 sequence.

## Conclusion

**READY WITH CONDITIONS.** Runtime alignment is possible without installing software: the exact Node 22.23.5/npm 10.9.9 portable runtime is available. The CI workflow exists and is active, but there are no recorded runs, its browser setup is inconsistent with Playwright configuration, its runtime is not exact, and Gitleaks is absent. The known Angular production audit findings remain a release blocker; do not represent CI as passing or production as security-approved until a real run and the required remediation evidence exist.

**Change boundary:** This report is the only requested artifact. No source, dependency, lockfile, runtime selector, CI workflow, branch, remote, or commit was changed; no tests/build/audit/CI dispatch was run.