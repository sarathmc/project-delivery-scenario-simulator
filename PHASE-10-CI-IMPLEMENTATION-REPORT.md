# Phase 10 — CI Implementation and Validation Report

**Assessment date:** 2026-12-08  
**Status:** **CI IMPLEMENTED WITH WARNINGS**  
**Baseline:** `a085818b20b673b592ce2088a391d26d874aca37` (`main`; matches `origin/main` at preflight)  
**Change boundary:** CI and documentation only. No application source, dependency manifest, lockfile, runtime selector, GitHub setting, branch, remote, or commit was changed.

## Executive summary

`.github/workflows/ci.yml` now defines separate functional, production-audit, and secret-scanning jobs. It pins Node.js `22.23.5` and checks npm `10.9.9`, uses `npm ci` and npm caching, aligns Playwright installation with its configured Chrome channel, and runs Gitleaks `8.30.1` over full Git history after verifying the release archive checksum. The audit remains an unsuppressed, independent blocking job.

Local checks under the documented runtime passed for dependency installation/tree, 21 unit tests, production build, four Playwright tests, and Gitleaks. `npm audit --omit=dev` exited 1 with seven Angular production vulnerabilities (four high, three moderate). The revised workflow has **not** run in GitHub Actions: these working-tree changes have not been committed or pushed. Therefore CI is implemented but remote validation is pending.

## Preflight findings

- The existing workflow was active, with `push`, `pull_request`, and `workflow_dispatch` triggers and no branch filter. The Phase 9 query found zero runs at that time; the reason for the earlier absence could not be established from the available evidence.
- GitHub later recorded a `push`-event run on `main` for baseline commit `a085818b20b673b592ce2088a391d26d874aca37`: [run 47903385139](https://github.com/sarathmc/project-delivery-scenario-simulator/actions/runs/47903385139). This confirms the configured push trigger works; the earlier zero-run result was point-in-time, and the precise reason no earlier run existed is not recoverable from that count alone. The prior workflow passed `npm ci`, unit tests, Playwright, and build, then failed at the production audit. It was not the updated workflow in this report.
- Node `22.23.5` and npm `10.9.9` are available in the portable local runtime. This report selected them for the current PowerShell process only; no machine-wide runtime setting was changed.
- `playwright.config.ts` selects Chrome. The old workflow installed Chromium, so the browser install command was mismatched. On this Windows host, `npx playwright install chrome` confirmed Chrome was already installed; no force reinstall was used.
- Gitleaks `8.30.1` is available locally. The Linux release checksum asset for `8.30.1` was checked and its exact `linux_x64` archive entry was confirmed. The workflow downloads that pinned archive and validates it before execution.
- The Phase 9 report has a prominent historical-status notice; `ANGULAR-MIGRATION-PLAN.md` now preserves the 2026-12-06 Git inspection failure as historical context and records the later verified repository root, branch, baseline commit, and need for a fresh clean-tree check before migration.

## Workflow implementation

The workflow retains push, pull-request, and manual-dispatch triggers and adds concurrency cancellation for superseded runs. Permissions are restricted to `contents: read`; no repository secret or long-lived credential is configured or logged.

| Job | Checks and behavior |
| --- | --- |
| `verify` | SHA-pinned checkout and setup-node actions; Node `22.23.5`, npm `10.9.9`, npm cache, `npm ci`, `npm ls`, unit tests, production build, Playwright Chrome plus OS dependency installation, and E2E tests. |
| `production-audit` | Runs independently with the same exact Node/npm and clean install, then executes `npm audit --omit=dev` without suppression or continue-on-error. Existing advisories therefore fail the job. |
| `secret-scan` | Checks out full history with read-only permissions, downloads Gitleaks `8.30.1`, verifies the official release checksum, then runs `gitleaks git --redact` without allowlists or rule suppression. |

The checkout `v6` and setup-node `v6` commit SHAs in the workflow were independently matched to their GitHub tag refs. The Gitleaks action is not used; the pinned CLI release avoids an action-managed token or comment/report upload. Workflow YAML parsed successfully and contained all three expected jobs.

## Local validation evidence

All commands below ran in the project root using Node `v22.23.5` and npm `10.9.9`. `npm ci` did not modify `package.json` or `package-lock.json`.

| Command | Result |
| --- | --- |
| `node --version`; `npm --version` | `v22.23.5`; `10.9.9`. |
| `npm ci` | Exit 0; installed 959 packages. npm reported 49 vulnerabilities across the full installed dependency tree; see production-only audit result below. |
| `npm ls` | Exit 0; dependency tree resolved without invalid/missing peer errors. |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Exit 0; 21/21 unit tests passed. |
| `npm run build` | Exit 0; initial bundle `249.06 kB`, lazy simulator chunk `257.69 kB`. |
| `npx playwright install chrome` | Exit 0; Chrome was already installed, so no reinstall occurred. |
| `npm run e2e` | Exit 0; 4/4 Playwright tests passed. |
| `npm audit --omit=dev` | **Exit 1 (expected and blocking):** 7 production findings, 4 high and 3 moderate, affecting Angular 19 dependency records across 11 advisories. npm reports its available automatic resolution as a breaking Angular 22 upgrade; no fix was applied. |
| Gitleaks `8.30.1` candidate file scan | Exit 0; scanned all 80 current tracked and untracked Git-eligible files individually; 0 findings and 0 scan failures. Values were redacted by the scanner. |
| Gitleaks `8.30.1` Git-history scan | Exit 0; scanned the existing single commit / approximately 777,890 bytes; 0 findings. |

The full-tree historical scan previously found 193 generated-copy detections in ignored Angular cache files; those remain classified and documented as before. The Gitleaks results above refer to the current eligible candidate and committed history, not a claim that the ignored-cache scan has no detections.

## GitHub Actions evidence versus local evidence

- **Verified remote run:** run `47903385139`, on the baseline commit and previous workflow. Checkout, setup-node, `npm ci`, Chromium install, 21 unit tests, 4 Playwright tests, and production build succeeded; `npm audit --omit=dev` failed. It did not include the new independent jobs, exact npm check, Chrome alignment, or Gitleaks scan.
- **Updated workflow:** no GitHub Actions run is available because this workflow change is uncommitted and unpushed. No remote validation result is claimed for it.
- **Local evidence:** the commands and results in the preceding table were executed locally on Windows. Local success does not establish that the revised workflow passes on GitHub's Ubuntu runner.
- No workflow was manually dispatched, and no GitHub repository settings were changed.

## Remaining failures and risks

1. Production security remains **NO-GO** until the Angular advisories are addressed in a separately approved migration/remediation and a fresh production audit passes. CI intentionally stays red for this gate; no `npm audit fix`, Angular upgrade, audit suppression, or peer bypass was used.
2. The revised workflow still needs a reviewed commit/push and an actual GitHub Actions run to validate its Ubuntu-specific Chrome/Karma setup, checksum-download shell, and Gitleaks job end to end.
3. This working tree includes CI/documentation edits and is not a clean migration baseline. Do not start Angular migration from this state; establish a reviewed, committed checkpoint and obtain separate migration approval first.
4. The full-history secret scan checks committed history; the separate local candidate-file scan covered the current uncommitted eligible files. Gitleaks cannot prove absence of every possible secret format.

## Rollback

No rollback was performed. If this CI-only proposal must be reverted before approval, first review the exact diffs and preserve the reports, then revert only the CI/documentation changes from this task (`.github/workflows/ci.yml`, `ANGULAR-MIGRATION-PLAN.md`, `TESTING.md`, and the Phase 9 status-note edit) using an explicitly approved Git operation. Do not reset the repository, alter dependencies, remove historical reports, or change the Angular baseline. If the change is later committed, revert that specific reviewed commit rather than rewriting shared history.

## Conclusion

**CI IMPLEMENTED WITH WARNINGS.** The pipeline implementation and local validation are complete, but the revised workflow has not yet been executed by GitHub Actions, and the production audit correctly fails on unresolved Angular 19 advisories. Keep the release NO-GO and treat remote CI validation as pending until an authorized push or PR produces an actual run.