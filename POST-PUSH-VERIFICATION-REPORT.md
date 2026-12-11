# Post-Push Verification Report

**Assessment date:** 2026-12-08  
**Status:** **VERIFIED WITH WARNINGS**  
**Scope:** Read-only verification of the pushed `main` baseline. This report was created after the Git/remote checks; it is intentionally untracked and was not staged or pushed.

## GitHub push verification

- **Local repository root:** the verified project root
- **Branch:** `main`
- **Commit:** `a085818b20b673b592ce2088a391d26d874aca37`
- **Commit message:** `simulator`
- **Commit date:** `2026-12-08` local Git date; GitHub API timestamp `2026-12-07T19:35:21Z`.
- **Remote:** `origin` → `https://github.com/sarathmc/project-delivery-scenario-simulator.git` (no credentials displayed).
- **Remote verification:** `git ls-remote origin refs/heads/main` returned the same SHA as local `HEAD`. GitHub's commit endpoint also returned that SHA.
- **Synchronization:** `git rev-list --left-right --count HEAD...origin/main` returned `0 0`; local and remote `main` were synchronized at inspection time.
- **Pre-report worktree state:** clean; 0 staged, 0 unstaged, and 0 untracked files. No push or other Git mutation was performed during verification.
- **Post-report state:** this requested report is a new untracked file. It has not been staged, committed, or pushed; therefore the worktree is no longer clean and the report is not yet on GitHub.

## Repository integrity

- The committed tree contains **77 files**. It includes Angular source and public assets, unit and Playwright tests, Angular/TypeScript/Playwright configuration, `package.json`, `package-lock.json`, `.gitignore`, `.github/workflows/ci.yml`, and project/security/migration documentation.
- `GIT-BASELINE-CONTENTS.md` documents the expected baseline categories and 77-file inventory. The local committed tree and the remote commit are identical by commit SHA; no candidate file was omitted from that pushed tree based on the recorded inventory and inspected categories.
- `.gitignore`, CI configuration, both package manifests, source, assets, tests, and documentation are committed.
- No committed paths matched checked sensitive/environment/key filename patterns or generated-output locations. Gitleaks `8.30.1` scanned all 77 committed files: **0 findings, 0 scan errors**. This is a scan result, not a guarantee against every possible secret format.
- The historical full-tree scan reported 193 detections in ignored Angular cache artifacts; the existing documented investigation classifies these as generated copies of one Angular metadata value, with 0 confirmed secrets and 0 unresolved findings. This historical full-tree scan was not repeated for this report.

## CI verification

- Workflow present: `.github/workflows/ci.yml` (`CI`), triggered by push, pull request, and manual dispatch.
- The workflow configures Node via `.nvmrc`, installs with `npm ci`, installs Playwright Chromium, and runs unit tests, Playwright E2E, production build, and `npm audit --omit=dev`.
- GitHub Actions page inspection showed **0 workflow runs**. Therefore there are no verified remote test, build, E2E, or audit results for this push. Do not treat local test evidence as a GitHub Actions pass.
- Existing local evidence in `GIT-BASELINE-CHECKLIST.md` and `SECURITY-REVIEW.md` records Node `22.23.5` / npm `10.9.9`, 21 unit tests, 4 Playwright tests, and a successful production build. These checks were not rerun for this post-push review.

## Runtime and dependencies

- **Documented runtime selector:** `.nvmrc` contains `22` (major line), not the exact patch `22.23.5`. `package.json` allows Node `>=22.0.0 <23.0.0`; CI follows `.nvmrc`.
- **Prior verified local runtime:** Node `22.23.5`, npm `10.9.9` (recorded in prior verification documents; not independently rerun here).
- **Current audit-shell runtime:** Node `v26.13.1`, npm `11.20.0`; this does not meet the project's Node 22 runtime target and is outside the Angular 19 support matrix. No tests/build were run under it for this report.
- Installed exact package versions observed through `npm ls --depth=0`: Angular framework packages `19.2.25`; Angular CLI and build-angular `19.2.27`; CDK `19.2.19`; TypeScript `5.7.3`; RxJS `7.8.2`; Zone.js `0.15.1`; Chart.js `4.6.2`; ng2-charts `8.0.0`; Playwright `1.65.2`; Karma `6.4.4`; Jasmine core `5.6.0` and Jasmine-related packages as listed by `npm ls`.
- The dependency tree command completed with no invalid/missing-peer warnings in its output. The current Node/npm versions differ from the documented verification runtime; this report did not modify dependencies or the lockfile.

## Security status

- Existing production audit evidence remains **NO-GO**: 7 vulnerable direct Angular package records (4 high, 3 moderate) covering 11 advisories. The findings and affected package paths are detailed in `SECURITY-REVIEW.md` and `SECURITY-ADVISORY-VERIFICATION.md`.
- The production audit was not rerun as part of this read-only verification. No advisories are claimed fixed, and the CI audit has no run result.
- Publishing the baseline is not production-security approval. Do not release until the advisories are remediated and a fresh lockfile-backed production audit and all release gates pass.

## Outstanding risks and next actions

1. Run or inspect a GitHub Actions workflow for this commit and record actual unit, E2E, build, and audit results. The audit is expected to remain a blocker based on existing evidence.
2. Verify and use the exact Node `22.23.5` / npm `10.9.9` baseline for local or CI validation; decide whether to pin the `.nvmrc` patch version if exact reproducibility is required.
3. Keep production release blocked pending approved Angular security remediation, migration validation, and successful final production audit.
4. Review this report, then separately authorize any staging/commit/push needed to add it to GitHub. No such authorization is implied here.

**Conclusion:** The push is verified: local and GitHub `main` point to the same commit, with the pre-report worktree clean and the 77-file expected project tree present. Status is **VERIFIED WITH WARNINGS** because GitHub Actions has no runs, the active shell is outside the supported runtime target, and the known Angular production advisories remain unresolved.