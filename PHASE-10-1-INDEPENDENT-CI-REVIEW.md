# Phase 10.1 — Independent CI Review

**Review date:** 2026-12-08  
**Baseline:** `a085818b20b673b592ce2088a391d26d874aca37`  
**Scope:** Read-only review of `.github/workflows/ci.yml`, `ANGULAR-MIGRATION-PLAN.md`, `TESTING.md`, `PHASE-9-RUNTIME-CI-READINESS-REPORT.md`, and `PHASE-10-CI-IMPLEMENTATION-REPORT.md`.

## Executive decision

**APPROVE WITH CONDITIONS.** Static review found no workflow path that suppresses the production audit or allows a failing required step to make its job succeed. The CI design is suitable to proceed to an authorized push/PR validation, but approval is conditional on reviewing the actual GitHub Actions run and confirming that the three checks are required by the repository's merge policy. The revised workflow has not yet run on GitHub, so its Ubuntu-specific behavior is not verified.

The audit is intentionally blocking: `npm audit --omit=dev` has no suppression or `continue-on-error` and returns nonzero for the known Angular 19 findings. Functional-test success is not a green overall workflow when `production-audit` fails.

## Evidence and limits

### Verified in the current files/session

- Workflow declares `push`, `pull_request`, and `workflow_dispatch` triggers with no branch filters; workflow permissions are limited to `contents: read`.
- `verify`, `production-audit`, and `secret-scan` are independent jobs. There is no `needs`, `if: always()`, or continue-on-error behavior that could skip or mask a required job failure.
- `npm ci`, `npm ls`, unit tests, production build, Chrome installation, and Playwright E2E are explicit steps. The test job does not run later steps after a failed earlier command under the normal GitHub Actions default.
- Node `22.23.5` is selected exactly and checked. Official Node.js release metadata lists bundled npm `10.9.9`, matching the workflow's npm assertion.
- Playwright config uses `channel: 'chrome'`; CI installs `chrome` with system dependencies, matching that configuration.
- Checkout and setup-node references are full commit SHAs; the recorded GitHub tag lookup matched those SHAs to v6. Gitleaks is version-pinned to `8.30.1`, and the workflow checks the downloaded archive against the checksum file before running it.
- The audit command is plain `npm audit --omit=dev`; it is not softened with `--audit-level`, `|| true`, or a non-blocking setting. Gitleaks uses `--redact` and does not add a rule allowlist.
- Current local validation evidence recorded in the implementation report: Node/npm versions matched; `npm ci`, `npm ls`, 21 unit tests, production build, and 4 Playwright tests passed; the production audit exited 1 with 7 Angular findings (4 high, 3 moderate). Local Gitleaks scans reported zero candidate/history findings, while the separate historical ignored-cache scan remains documented as 193 generated-copy detections.
- The latest observed worktree has three modified tracked files and three untracked reports, no staged files, and no package manifest/lockfile diff. `git diff --check` passed. This is not a clean committed CI implementation.

### Not verified

- No GitHub Actions run exists for this revised workflow. The previously observed run was on the baseline commit and an earlier workflow revision; it does not validate this configuration.
- `actionlint` was not installed, and no Ubuntu runner was available locally. YAML parsing alone does not validate GitHub Actions expression semantics or operating-system behavior.
- GitHub branch-protection/ruleset configuration and whether these job names are enforced as required checks were not inspected. A failing audit job can be bypassed for merging if repository policy does not require the intended status checks.
- No fresh tests, build, audit, or Gitleaks scan were run specifically for this review; recorded Phase 10 results are cited as prior execution evidence.

## Findings by severity

### Medium — Revised workflow requires a real GitHub Actions run before it is treated as validated

The Windows local run cannot verify `npx playwright install --with-deps chrome`, Karma's `ChromeHeadless` behavior, the Linux archive/checksum shell, or the Gitleaks job on `ubuntu-latest`. The implementation report correctly labels remote validation pending. After an authorized push or PR, inspect every job and its logs, including the expected failing production audit, before calling the workflow operational.

**Remediation:** Run the revised workflow from the reviewed commit/PR and record its run URL and each job conclusion. Do not equate local passes with remote CI success.

### Medium — Confirm merge policy requires all intended jobs

The workflow itself does not make jobs required checks; that is controlled by repository rules. Since the audit is intentionally red, this must be an explicit policy decision rather than an accidental bypass. The secret scan and functional verification should also be required before merge if they are release gates.

**Remediation:** Before relying on CI as a merge gate, inspect branch protection/rulesets and require the exact `verify`, `production-audit`, and `secret-scan` check names (or the corresponding displayed job names). Keep audit failure visible; do not make it non-blocking merely to obtain a green badge.

### Low — Gitleaks checksum is fetched from the same release origin as its archive

The workflow's checksum check detects archive corruption or mismatch with the downloaded checksum file, but both files come from the same GitHub release origin. It is not an independent authenticity anchor if that release source is compromised.

**Remediation:** Consider pinning the expected SHA-256 digest in reviewed workflow source or verifying a signed release/checksum through an independently trusted key. This is a defense-in-depth improvement, not evidence that the present checksum comparison is incorrect.

### Low — CI does not retain machine-readable audit or Playwright failure artifacts

The audit output is visible in job logs, but the workflow does not request JSON output or preserve an audit report. Playwright is configured to retain traces on failure locally, but no artifact-upload step retains `test-results` from a failed GitHub run. This reduces durable diagnostic evidence without changing the pass/fail behavior.

**Remediation:** Consider preserving redacted audit JSON and Playwright traces/reports on failure with an artifact-retention policy that avoids publishing secret-bearing data. Ensure artifact upload does not override the original failing job result.

## Review by requested area

| Area | Assessment |
| --- | --- |
| Job separation and failure handling | Three independent jobs provide useful result visibility. A nonzero command fails its job; no masking constructs were found. Overall success still requires all jobs to pass. |
| Push/PR triggers | Push, pull-request, and manual-dispatch triggers are present without branch filters. The earlier baseline run demonstrates the old push trigger worked, not that this revision has run. |
| Node/npm pinning | Exact Node and npm versions are checked; official Node release metadata confirms the pair. npm is not separately installed, but Node `22.23.5` bundles the asserted npm version. |
| `npm ci` | Used in both dependency-installing jobs and relies on the lockfile. No manifest or lockfile changes were reported. |
| Unit/build | Unit tests and production build are explicit blocking steps in `verify`. |
| Playwright | CI installs Chrome plus OS dependencies; this agrees with `channel: 'chrome'` in the checked-in Playwright config. Linux execution remains unverified remotely. |
| Production audit | Intentionally blocking and unsuppressed. The known audit failure cannot be reported as a successful audit job. |
| Gitleaks | Full-history checkout and redacted Gitleaks scan are configured. The local candidate scan is separate evidence; the GitHub job itself scans repository history, including committed PR content. |
| Permissions/action pinning | `contents: read` is least-privilege for these jobs. Checkout/setup-node use full SHAs; Gitleaks is a pinned CLI rather than an action. |
| Documentation/rollback | Phase 9 is prominently marked historical; the migration plan records the resolved Git context and still requires a fresh clean baseline. Phase 10 distinguishes local evidence from remote evidence and preserves NO-GO security status. Rollback warns against broad resets and calls for reverting only reviewed CI/docs changes; when applying it, include all affected files and preserve evidence reports. |

## Documentation accuracy notes

- `TESTING.md` accurately describes triggers, runtime checks, independent security jobs, read-only permissions, and the requirement to verify results in GitHub Actions.
- The Phase 9 report retains its original point-in-time findings and prominently directs readers to Phase 10 for current evidence; it does not falsely claim the revised workflow passed remotely.
- `ANGULAR-MIGRATION-PLAN.md` preserves the old Git-inspection failure as historical, reports the later verified baseline, and warns that the current worktree is not a clean migration baseline. It does not imply migration approval.
- `PHASE-10-CI-IMPLEMENTATION-REPORT.md` accurately states that the updated workflow is uncommitted/unpushed and that the production audit still fails. Its rollback file list should be checked against the exact final diff before any rollback so that the implementation report itself and evidence reports are preserved as intended.
- The audit finding counts and local test outcomes are treated as recorded results, not independently rerun evidence in this review.

## Pre-push checklist

- [ ] Review the exact diff and confirm only the intended workflow/documentation files are included; do not include unrelated untracked reports by accident.
- [ ] Confirm the target commit/PR contains the workflow and all supporting documentation, with no package manifest or lockfile changes.
- [ ] Ensure repository rules require the intended CI jobs; explicitly decide how the known failing production-audit gate affects merge policy without suppressing it.
- [ ] Push/open the PR only with the owner's authorization, then inspect the revised GitHub Actions run and verify every job's actual conclusion.
- [ ] Confirm Gitleaks output is redacted and the audit result remains visible and nonzero until advisories are remediated.
- [ ] Keep Angular migration separate; this review grants no migration, merge, or release approval.

## Conclusion

**APPROVE WITH CONDITIONS.** The workflow is statically coherent, uses appropriate least-privilege permissions and pinned actions, and preserves real failure signals—including the known production audit failure. Proceeding to authorized remote validation is reasonable, but do not claim CI validated or treat checks as merge gates until a revised GitHub run is inspected and branch-protection requirements are confirmed. Production release remains **NO-GO** while the Angular audit findings remain unresolved.