# Phase 10.7 — GitHub Branch Protection Readiness Assessment

**Assessment date:** 2026-12-08  
**Repository:** `sarathmc/project-delivery-scenario-simulator`  
**Conclusion: READY FOR OWNER AUTHORIZATION**

## Executive summary

The published CI run provides two exact successful check names suitable for the agreed merge gate: `Unit, E2E, and production build` and `Gitleaks secret scan`. The separate `Production dependency audit` check failed on seven production vulnerabilities (three moderate, four high); keep it unsuppressed and visible as a hard production-release gate, but do not require it for merging security-remediation pull requests.

GitHub currently reports `main` as the default branch, no branch protection for `main`, and no repository or inherited rulesets. Thus PR-only merging, checks, review count, force-push/deletion restrictions, and bypass policy are not presently enforced. The proposed configuration is ready for separate owner authorization; this assessment did not change settings.

## 1. Repository state

- Current branch: `main`.
- Local `HEAD`: `f6fdb76a78c2c9391de15a374ab45e014520eac3`.
- `origin/main`: `f6fdb76a78c2c9391de15a374ab45e014520eac3` (matches local `HEAD`).
- The published commit message is `ci: add reproducible Angular quality gates`; its two files are `.github/workflows/ci.yml` and `TESTING.md`.
- At the final read-only status check: no staged files; five modified tracked documents and twelve untracked reports were present, including this assessment report. The other existing worktree items were left untouched.
- The read-only checks found no differences in `package.json`, `package-lock.json`, application source, or E2E tests. No attempt was made to clean or otherwise change the worktree.

## 2. CI evidence and exact check names

Inspected the Phase 10.6 report, Phase 10.5 publication report, actual workflow, and `TESTING.md`. GitHub Actions run `47920029787` (run 2) completed for commit `f6fdb76a78c2c9391de15a374ab45e014520eac3`, with overall conclusion `failure`.

| Exact GitHub check name | Workflow job | Latest verified conclusion | Suitable required merge check? |
|---|---|---|---|
| `Unit, E2E, and production build` | `verify` | `success` | **Yes.** This is one combined check; its successful conclusion covers unit tests, production build, and Playwright E2E. GitHub did not expose those as three separate status checks in this run. |
| `Gitleaks secret scan` | `secret-scan` | `success` | **Yes.** Full-history scan completed with zero leaks reported for the two commits in the run. |
| `Production dependency audit` | `production-audit` | `failure` | **No, not as a universal merge requirement.** Keep as an unsuppressed release gate so a failing existing audit does not prevent security-remediation PRs from merging. |

These are exact check-run names verified in the Phase 10.6 GitHub evidence, not names inferred from YAML. The actual workflow independently runs the three jobs on push, pull request, and manual dispatch. The first job contains unit, build, and E2E steps; they are not separately selectable required checks based on this run.

### Audit evidence qualification

The run's production-scope `npm audit --omit=dev` exited 1 and reported seven vulnerabilities: three moderate and four high, in Angular-related production dependencies. The retrieved run output contained nine distinct GHSA IDs. Two IDs present in the earlier eleven-advisory historical baseline (`GHSA-ff3f-86qr-9cv3` and `GHSA-62vg-58rm-qff7`) were absent from this run's output. Their absence is not evidence that they are resolved; a fresh audit at an approved remediation/release checkpoint must establish their current status. The audit job's failure is a real security finding, not an infrastructure error according to the retrieved report. The broader install-log vulnerability total is not the production audit result.

## 3. Current GitHub protection state

Read-only GitHub CLI/API checks on the assessment date returned:

| Setting or resource | Current observed state | Evidence / qualification |
|---|---|---|
| Repository default branch | `main` | Repository API response. |
| Classic branch protection for `main` | **Not enabled** | `GET` branch protection returned HTTP 404, “Branch not protected.” |
| Repository and inherited rulesets | **None returned** | Rulesets query with parent rules included returned an empty list. |
| Require pull request | **Not enforced** | No branch protection or applicable ruleset is active. |
| Required approval count | **Not enforced / none configured** | No active review rule. This is not the same as an active zero-approval PR-only rule. |
| Required status checks | **None configured** | No active protection/ruleset; successful check names are available from the completed run. |
| Restrict force pushes | **Not enforced by branch protection/rulesets** | No active rule was found. |
| Restrict branch deletion | **Not enforced by branch protection/rulesets** | No active rule was found. |
| Administrator bypass | **No active rule/bypass setting to inspect** | No protection/ruleset exists. Proposed policy is to disallow bypass where GitHub exposes that control. |

The observed 404 is accompanied by GitHub's explicit `Branch not protected` response; it is not being interpreted as an unknown API error. The rulesets query returned `[]`. These checks describe the repository and inherited rules visible to the authorized read-only query; no settings were changed.

## 4. Proposed configuration for a separately authorized change

| Policy | Proposed setting and exact value | Reason and evidence | Limitation / ambiguity |
|---|---|---|---|
| PR-only updates to `main` | Enable **Require a pull request before merging** (`required_pull_request_reviews` enabled / ruleset PR requirement enabled). | Owner-approved preference; currently no protection or ruleset enforces PRs. | Verify GitHub's effective behavior for zero required approvals when applying the rule. |
| Required approvals | `0` | Owner-approved preference. Do not require approvals. | Keep the PR requirement enabled independently of approval count; zero approvals must not be mistaken for disabling the PR requirement. |
| Required functional check | Require exact context `Unit, E2E, and production build`. | Verified successful check from run 2; job includes unit tests, E2E and production build. | One combined status check, not three separate checks. A changed workflow/job name would require a policy update. |
| Required secret check | Require exact context `Gitleaks secret scan`. | Verified successful check from run 2; reports zero leaks in scanned history. | Reconfirm exact name on a future run before applying settings. |
| Production audit merge requirement | Do **not** add `Production dependency audit` as a required merge check. | Owner-approved policy; current check fails on existing Angular advisories, and requiring it would block security-remediation PRs. | The job remains visible and must not be made allowed-to-fail or suppressed. |
| Status-check freshness | Require the selected checks on the latest commit; do not require the branch to be up to date with `main` unless the owner separately chooses strict/up-to-date enforcement. | Prevents relying on a stale green check while avoiding an unapproved extra synchronization gate. | Exact strictness behavior differs between classic protection and rulesets; choose and verify when configuring. |
| Force pushes | Block / disable force pushes to `main`. | Owner-approved preference; prevents rewriting the protected branch history. | Enforcement applies only once a protection rule/ruleset is active and may have explicit bypass actors if configured. |
| Branch deletion | Block / disable deletion of `main`. | Owner-approved preference; protects the primary branch. | Verify any bypass actors and repository-level permissions separately. |
| Administrator bypass | Disable bypass for administrators where the selected GitHub rule type exposes it; do not add bypass actors. | Recommended to make the agreed controls meaningful and reduce accidental bypass risk. | Not currently configured; exact UI/API field depends on using classic protection versus a ruleset. |
| Production release | Keep production deployment **NO-GO** until a fresh unsuppressed production audit passes and all release gates pass. | Current audit failure and Phase 10.6 evidence; owner-approved hard release gate. | Branch protection alone does not enforce a production deployment policy unless deployment/release controls are separately configured. |

Do not require a synthetic “overall CI” check: the workflow's overall run is red while the audit remains red, and that would prevent the intended security-remediation PR path. Require only the two exact successful checks above for merging. Keep the audit check observable and independently failing.

## 5. Risk assessment and merge/release distinction

- **Wrong check name can block every PR:** required status contexts must match GitHub's exact names. These names were verified from one completed run; re-query a recent run immediately before configuring, then verify the setting reports both contexts.
- **No required checks can allow unverified merges:** currently no protection is active. Once authorized, requiring the combined functional check and Gitleaks check makes their failures block merging while covering all requested functional stages and secret scanning.
- **Red audit and security-remediation work:** requiring the failed production audit universally would block the very PRs intended to remove the vulnerabilities. Excluding it only from the merge-check list preserves the repair path; it does not mark the audit as passed or weaken release policy.
- **Administrator bypass:** no active bypass configuration exists to inspect. Enabling protection without excluding administrative bypass could allow controls to be circumvented; disable bypass where available and review any actors explicitly.
- **Plan/API limits:** the read-only calls succeeded for repository metadata, branch protection, and rulesets; no access limitation prevented this assessment. GitHub may present classic branch protection and rulesets with different field names, so confirm the final effective values in GitHub after any separately authorized change. This assessment does not assert a particular plan entitlement beyond the observed API results.
- **Production release remains separate:** `Production dependency audit` failed. A green merge gate would mean only that the two selected merge checks passed; it would not mean production is secure or approved. No production deployment while Angular production advisories remain unresolved.

## 6. Exact settings requiring separate authorization

If the owner separately authorizes configuration, the intended target is `main` with:

1. Require pull requests before merging: **enabled**.
2. Required approvals: **0**.
3. Required status checks: **`Unit, E2E, and production build`** and **`Gitleaks secret scan`** only.
4. Require the selected checks on the latest commit; strict branch-up-to-date requirement: **not enabled unless separately approved**.
5. Force pushes: **blocked**.
6. Branch deletion: **blocked**.
7. Administrator/ruleset bypass: **disabled / no bypass actors**, where supported.
8. `Production dependency audit`: **not a merge requirement; remains an unsuppressed hard production-release gate**.

Before applying any future change, recheck branch tip, default branch, latest check names, and existing protections/rulesets. After separate authorization, verify the effective GitHub settings and a PR's reported required checks. This report grants no authorization to configure them.

## Conclusion

**READY FOR OWNER AUTHORIZATION.** Exact merge-check names are verified from the completed remote run, and the current protection state is directly inspected. The proposed policy preserves the owner-approved zero-approval PR path for security fixes while keeping the failing audit visible and blocking production release. No branch protection, ruleset, workflow, source file, or Git history was changed in this assessment.