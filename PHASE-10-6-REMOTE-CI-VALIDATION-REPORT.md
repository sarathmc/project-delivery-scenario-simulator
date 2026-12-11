# Phase 10.6 — GitHub Actions Remote CI Validation Report

**Conclusion: REMOTE CI VALIDATED WITH EXPECTED AUDIT FAILURE**  
**Run:** [CI #2](https://github.com/sarathmc/project-delivery-scenario-simulator/actions/runs/47920029787)  
**Run ID:** `47920029787`  
**Commit:** `f6fdb76a78c2c9391de15a374ab45e014520eac3`

## Executive summary

GitHub Actions completed the run for the published CI workflow. The functional job (unit tests, production build, and Playwright E2E) and Gitleaks job succeeded. The unsuppressed production audit failed, making the overall run conclusion `failure`; this is the expected visible security gate, not a fully green CI result. Production remains **NO-GO** while the Angular production dependency findings are unresolved.

The audit log verifies seven vulnerabilities (3 moderate, 4 high) and vulnerable Angular 19.2.25 packages. The current log explicitly lists nine distinct advisory IDs, whereas the previously verified baseline records eleven. Two router advisory IDs from that historical list are not present in the retrieved run output; this report does not claim that all eleven were independently re-confirmed by this run.

## Repository and commit verification

- Local root: `E:\Projects\project-delivery-scenario-simulator`.
- Current branch: `main`.
- Local `HEAD` and `origin/main`: both `f6fdb76a78c2c9391de15a374ab45e014520eac3`.
- Commit message: `ci: add reproducible Angular quality gates`.
- Commit tree contains exactly `.github/workflows/ci.yml` and `TESTING.md`.
- Git status showed no staged changes. It also showed five pre-existing modified documentation files and ten untracked reports, left untouched; no source files or dependency manifests/lockfile are modified in the worktree.
- No corrective Git action was taken.

## Run and exact check results

Run metadata retrieved from GitHub Actions API:

| Field | Verified value |
|---|---|
| Event | `push` |
| Run number / ID | `2` / `47920029787` |
| Head SHA | `f6fdb76a78c2c9391de15a374ab45e014520eac3` |
| Final status / conclusion | `completed` / `failure` |
| Updated | `2026-12-07T21:13:20Z` |

GitHub check-run names and conclusions (these are the exact names returned by GitHub):

| Exact check name | Conclusion | Evidence |
|---|---|---|
| `Unit, E2E, and production build` | `success` | All job steps completed successfully, including Node/npm verification, `npm ci`, `npm ls`, unit tests, production build, Playwright browser installation, and Playwright E2E tests. |
| `Gitleaks secret scan` | `success` | Full-history checkout and scan step completed; Gitleaks `8.30.1` was checksum-verified; log reports two commits scanned and zero leaks. |
| `Production dependency audit` | `failure` | `npm audit --omit=dev` exited 1 after reporting production dependency vulnerabilities. |

All three checks belong to the expected head SHA. There is no successful overall-workflow conclusion because the audit check failed.

## Production audit failure analysis

The audit job successfully checked out the expected commit, installed dependencies with `npm ci`, verified Node `22.23.5` and npm `10.9.9`, then ran the workflow's unsuppressed `npm audit --omit=dev`. The command exited with code 1. No log evidence indicates an npm/network failure, lockfile-install error, or workflow configuration problem.

The audit output reports **7 vulnerabilities: 3 moderate and 4 high**. It identifies vulnerable Angular packages at `<=19.2.25`, including `@angular/common`, `@angular/compiler`, and `@angular/core`, with Angular forms, platform-browser, platform-browser-dynamic, and router dependency paths shown. npm's proposed automatic fix is a breaking install of Angular `22.3.2`; no fix was applied.

The run log lists these nine distinct GHSA identifiers: `GHSA-48r7-hpm6-gfxm`, `GHSA-39pv-4j6c-2g6v`, `GHSA-jhpw-976m-542j`, `GHSA-p297-fm68-3q8c`, `GHSA-jfgx-762w-99vr`, `GHSA-58w9-8g37-x9v5`, `GHSA-jj27-h5hq-8x99`, `GHSA-hh8m-fm6v-7cvg`, and `GHSA-rgjc-h3x7-9mwg`. The previously recorded eleven-advisory baseline also includes `GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7` for Angular router; those two are not shown in this run's retrieved audit output. Therefore:

- The run confirms the known Angular 19 production audit failure and the same aggregate count/severity previously recorded.
- It does not independently confirm the complete historical set of eleven advisory IDs; the two router findings require a fresh audit at a later approved remediation checkpoint for current status.
- No evidence shows a new non-Angular vulnerability in the production audit output. The install log's all-dependency vulnerability summary is outside the `--omit=dev` production audit scope and is not substituted for its result.

## Gitleaks evidence

The successful `Gitleaks secret scan` check used full-history checkout (`fetch-depth: 0`) and ran the workflow's redacted Git-history scan. The job log reports two commits scanned and zero leaks; the release checksum verification and scan both succeeded. This is evidence for the Git history included in this run, not for ignored local working-tree cache files. The historical 193 ignored Angular cache detections remain a separate local scan/triage record and are not represented as findings from this remote Git-history scan.

## Merge-gate readiness

The exact check names are now verified for this run. Under the previously approved policy, candidate required merge checks are:

- `Unit, E2E, and production build` — includes unit tests, production build, and Playwright E2E.
- `Gitleaks secret scan` — full-history secret scan.

`Production dependency audit` should remain a visible, unsuppressed hard production-release gate, but is intentionally excluded from universal PR merge requirements so security-remediation changes can merge. Do not treat this policy as configured: this audit did not inspect current branch protection/rulesets, and no GitHub settings were changed. The verified names provide evidence for a separate, explicitly authorized settings operation; recheck current repository policy immediately before any configuration.

## Risks, limitations, and next action

- Overall remote CI is **failed**, not passed, due to the audit. Functional verification and secret scanning passed.
- Production deployment remains **NO-GO** until Angular production advisories are remediated and a fresh unsuppressed production audit passes alongside all release gates.
- The retrieved audit log does not show two router advisory IDs from the previous eleven-advisory record; do not infer resolution from their absence in this output.
- Branch-protection state was not queried in this validation. No setting is asserted as active.
- Recommended next action: retain these run results as evidence, continue security remediation through the separately approved migration process, then require a fresh lockfile-backed `npm audit --omit=dev` and repeat all functional/security CI checks. Branch protection may be configured only after separate authorization.

No workflow was rerun or dispatched. No repository files other than this new report were changed, and no GitHub repository settings were modified.