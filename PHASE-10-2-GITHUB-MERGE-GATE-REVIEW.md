# Phase 10.2 — GitHub Merge-Gate Review

**Review date:** 2026-12-08  
**Repository:** `sarathmc/project-delivery-scenario-simulator` (public)  
**Default branch:** `main`  
**Baseline:** `a085818b20b673b592ce2088a391d26d874aca37`  
**Scope:** Read-only GitHub repository/settings and local proposed CI workflow review. No repository settings or project files other than this report were changed.

## Executive decision

**READY WITH CONDITIONS.** GitHub’s API confirms that `main` has no classic branch-protection configuration, and the repository rulesets query returned no rulesets. Therefore no required checks, PR approval count, direct-push restriction, or administrator enforcement is currently established by those mechanisms. The revised CI workflow is local and unpushed, so its job checks cannot yet be selected/verified as GitHub-required checks and it has no remote run evidence.

Do not treat the repository as protected or CI-gated for merging. Before relying on it, the owner should configure a pull-request-based `main` policy and verify the actual check names after a run of the revised workflow. Keep the production audit unsuppressed and visible, but do not make that currently failing check a universal merge prerequisite: that would prevent the Angular security-remediation/migration PR itself from merging. Make it a mandatory production-release gate instead, with production remaining **NO-GO** until it passes.

## Verified repository settings

| Setting | Evidence and result |
| --- | --- |
| Repository visibility and default branch | GitHub CLI returned public repository `sarathmc/project-delivery-scenario-simulator`; default branch is `main`. |
| Classic branch protection for `main` | `GET /repos/{owner}/{repo}/branches/main/protection` returned HTTP 404, “Branch not protected.” No classic protection was found. |
| Required status checks | None are enforced by classic branch protection. The local proposed workflow has checks described below, but these have not been made required by GitHub. |
| Required PR approvals | No classic protection configuration was found, so no required approval count is established there. |
| Direct-push restriction | No classic protection restriction was found. Direct pushes are not restricted by classic branch protection. |
| Administrator enforcement | No classic protection configuration exists to enforce for administrators. |
| Repository rulesets | The repository rulesets API returned an empty list; no repository-level ruleset was found. |
| Actions enabled/allowed | Actions are enabled and repository policy allows all actions. SHA pinning is not required by repository policy. |
| Default workflow token permissions | GitHub reports `read`; workflows cannot approve pull requests with the `GITHUB_TOKEN` (`can_approve_pull_request_reviews: false`). |
| Proposed workflow permissions | Local `.github/workflows/ci.yml` explicitly declares `contents: read`. Its checkout/setup-node actions are pinned to full commit SHAs. These local choices do not change repository-level Actions policy. |

The authenticated read-only GitHub CLI queries used the existing session; no token or credential value is included here. Repository-level rulesets were queried, but no organization-level policy was inferred from their absence. Any external organization/enterprise policy not exposed by these repository endpoints remains unverified.

## Current Git and remote CI state

- Local `HEAD` and `origin/main` both resolve to `a085818b20b673b592ce2088a391d26d874aca37`.
- The revised CI workflow and its supporting documentation remain uncommitted local changes. Git status showed three modified tracked files and four untracked reports, with no staged files. No push or PR was performed.
- The proposed revised workflow has not run on GitHub. The job names below are from the local workflow only.
- On the baseline commit, the GitHub check-runs endpoint showed a completed `verify` check with conclusion `failure`; the combined commit status was `pending` with no legacy statuses. The known historical workflow run failed at the production dependency audit. These are baseline-era results, not evidence for the revised workflow.

## Proposed CI check names

Local `.github/workflows/ci.yml` declares workflow name `CI` and these job IDs/display names:

| Job ID | Configured display name | Purpose |
| --- | --- | --- |
| `verify` | `Unit, E2E, and production build` | Locked install, runtime/dependency checks, unit tests, production build, Playwright Chrome installation, and E2E tests. |
| `production-audit` | `Production dependency audit` | Runs `npm audit --omit=dev` with no suppression; currently expected to fail on Angular 19 findings. |
| `secret-scan` | `Gitleaks secret scan` | Redacted Gitleaks scan of full Git history. |

GitHub has not emitted check runs for this revised workflow. The exact status-check identifiers that should be configured as required must be confirmed from the first actual PR/run in GitHub; do not assume whether the UI presents the job display names alone or workflow-qualified names. The workflow currently has no branch filters, so its declared `push`, `pull_request`, and manual-dispatch triggers are broad.

## Recommended merge and release policy

### Mandatory for merging to `main`

After the revised workflow has run and its exact GitHub check identifiers are known, require:

1. `Unit, E2E, and production build` (`verify`).
2. `Gitleaks secret scan` (`secret-scan`).
3. At least one approving review from someone other than the PR author, with stale approvals dismissed or approval reset when material changes are pushed; protect the ruleset against bypass, including administrators, unless an explicitly governed emergency exception is chosen.
4. Pull requests only; disallow direct updates to `main` except a documented, audited emergency bypass.

These requirements are recommendations, not currently configured controls. The branch-protection API response and empty rulesets list show they are not established by the queried repository-level policy.

### Mandatory for production release

- `Production dependency audit` (`production-audit`) must pass on the exact release candidate, along with the functional and secret-scan checks.
- Keep `npm audit --omit=dev` unsuppressed and blocking within its CI job. A red audit result is an accurate security signal; do not use `continue-on-error`, allow-failure, `|| true`, audit-level suppression, or advisories allowlists.
- Do not release while the known Angular 19 production advisories remain. Current recorded evidence is seven vulnerable direct Angular package records across eleven advisories (four high, three moderate); verify again against the release lockfile.

Keeping `production-audit` visible but not a universal merge-required check allows a security remediation PR to merge after the functional and secret checks pass, even while the audit job correctly remains red. The merge must not be represented as production-safe; the audit remains a hard release/deployment gate. If the owner instead makes the audit universally required, a separately governed, narrowly scoped remediation exception or staged migration merge policy is necessary to avoid making the vulnerability fix impossible to merge. No such bypass is currently configured or approved.

## Current merge-gate status

**No repository-level merge gate verified.** `main` is not protected by classic branch protection, no repository rulesets were returned, and no required status checks or PR approvals are configured through the queried endpoints. Direct-push prevention and administrator enforcement are therefore not verified as active. The workflow file itself does not impose merge policy.

The production audit is known to fail on the current dependency baseline. That failure blocks production release, but—under the recommended policy—should not block a remediation PR that passes functional and secret checks. CI status and release approval are separate decisions.

## Exact owner decisions outstanding

1. Approve enabling a `main` pull-request ruleset/protection policy, including whether administrators are subject to it and what emergency bypass is permitted.
2. Approve the required merge checks: recommend `verify` and `secret-scan`, after confirming their exact GitHub check identifiers on a revised-workflow run.
3. Approve the PR review requirement and whether CODEOWNERS/review dismissal is needed.
4. Confirm that `production-audit` is a mandatory production-release gate but not a universal merge gate while remediation is in progress; production remains NO-GO until it passes.
5. Decide whether repository Actions policy should move from “all actions allowed” to an allowlist and whether SHA pinning should be required. Current workflow action references are pinned, but repository policy does not enforce that practice.
6. Authorize separately any push/PR needed to produce the revised workflow’s remote validation run. This review itself performs no push, commit, PR creation, or settings change.

## Recommended next steps

1. Obtain owner decisions above; configure repository protections only with separate explicit authorization.
2. After authorized publication of the reviewed CI changes, inspect the actual PR run and capture the exact displayed check names and conclusions. Expect the production audit to remain failing until Angular remediation is complete.
3. Configure the approved required checks and PR rules, then verify them through GitHub’s settings/API and a test PR before treating them as an enforced merge gate.
4. Keep release status **NO-GO** until the production audit passes on the final lockfile and all release checks have actual evidence.

## Final recommendation

**READY WITH CONDITIONS.** The current repository configuration has no verified merge protections, and the revised workflow remains local. The CI proposal may proceed to separately authorized remote validation, but do not call branch protection enabled, do not rely on checks as merge gates until settings are applied and verified, and do not equate merge eligibility with production security approval.