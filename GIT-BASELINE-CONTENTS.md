# Git Baseline Contents

**Scope:** Proposed initial commit inventory for `E:\Projects\project-delivery-scenario-simulator`. This is a review list, not a staging action.

## Include after review

- Application and static assets: `src/`, `public/`.
- Browser tests: `e2e/`, `playwright.config.ts`, and unit/component `*.spec.ts` files under `src/`.
- Dependency definitions: `package.json`, `package-lock.json`.
- Angular and TypeScript configuration: `angular.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json`.
- CI and project conventions: `.github/workflows/ci.yml`, `.editorconfig`, reviewed `.vscode/` project configuration, `.nvmrc`, and the reviewed `.gitignore`.
- User and engineering documentation: `README.md`, `ARCHITECTURE.md`, `DOMAIN-MODEL.md`, `CALCULATION-ASSUMPTIONS.md`, `CALCULATION-VALIDATION.md`, `TESTING.md`, `DEVELOPMENT-GUIDE.md`.
- Security and release records: `SECURITY-REVIEW.md`, `RELEASE-CHECKLIST.md`, `ANGULAR-MIGRATION-PLAN.md`, `ANGULAR-MIGRATION-REVIEW.md`, `ANGULAR-DEPENDENCY-COMPATIBILITY.md`, `SECURITY-ADVISORY-VERIFICATION.md`.
- Git discovery/baseline records: `GIT-BASELINE-REPORT.md`, `GIT-REMOTE-VERIFICATION.md`, and this checklist/contents/security review, after final review.

## Exclude

- `node_modules/`, `dist/`, `.angular/cache/`, coverage, Playwright report/results, logs, temporary files, and generated output.
- `.env` and all environment-specific secret files; access tokens, passwords, cloud credentials, database credentials, signing keys/certificates, and credential-bearing URLs.
- `.git/` internals are preserved in the backup but are not added as ordinary files (Git manages them separately).
- `.junie/` local AI-agent plan/configuration material from the initial baseline; it is ignored by `.gitignore` and remains on disk unless the repository owner later approves a specific artifact.
- Personal data, local machine/user-specific settings, and files whose provenance or purpose is not established.

## Current inventory facts

- Current Git-eligible candidate inventory: **77 files** after excluding `.junie/`; regenerate the exact list at staging time because the unborn `main` has no commit baseline. No files are staged.
- `.gitignore` protects environment and credential paths, common extensionless SSH private-key filenames, `.junie/`, cloud/local credential configuration, and generated framework/build/test output. The Phase 1 plan at `.junie/plans/delivery-scenario-simulator-phase-1.md` is a local AI-agent working artifact, not maintained product documentation; it remains on disk and is excluded.
- The unchanged same-computer OneDrive-backed backup [verified; exact location retained in private records] contains 78 files / 806,874 bytes, including one `.junie` plan. The previously recorded comparison found four expected differences: `.gitignore`, `GIT-BASELINE-CHECKLIST.md`, `GIT-BASELINE-CONTENTS.md`, and `GIT-SECURITY-REVIEW.md`; no source, application asset, test, package, or application configuration differences were found in that comparison. This documentation remediation has since also updated those three Markdown files and `GIT-BASELINE-REPORT.md`; a new hash comparison was not run and the backup was not modified. This is not off-device backup.
- Gitleaks `8.30.1` rescanned all 77 current candidate files after documentation remediation: **0 findings and 0 scan errors**. Existing full-tree scan evidence remains 193 detections in eight ignored `.angular/cache/19.2.27/**` artifacts, classified as generated copies of one Angular metadata identifier (0 confirmed secrets, 0 unresolved); do not suppress the rule or call the full-tree scan clean. See `GIT-BASELINE-CHECKLIST.md` for per-file evidence and preserve that record.
- Previously recorded runtime checks passed under Node `22.23.5` / npm `10.9.9`: `npm ls`, 21 unit tests, 4 Playwright tests, and production build. They were not rerun in the current Node `26.13.1` shell. No files were staged, committed, or pushed.
- Owner decisions remain pending: confirmation about possible other project-history sources and acknowledgement that Angular 19 production advisories remain unresolved. Baseline preparation does not approve production security or the Angular migration; explicit staging/commit authorization has not been given. See `GIT-BASELINE-CHECKLIST.md`.