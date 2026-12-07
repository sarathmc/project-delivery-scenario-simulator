# Git Baseline Checklist

**Assessment date:** 2026-12-08  
**Status:** **TECHNICAL REVIEW COMPLETE — OWNER DECISIONS PENDING**  
**Project root:** `E:\Projects\project-delivery-scenario-simulator`

## Verified state

- Git root is the project directory; local branch is unborn `main`, `HEAD` has no commit, and no local refs exist. `git status --porcelain=v2 --branch` reports the initial branch and untracked project files.
- The worktree is not clean: project files are untracked. `git diff --cached --quiet` confirms no staged changes. The configured remote name is `origin`; do not change its URL as part of this preparation.
- The owner-confirmed canonical GitHub repository was previously checked read-only and reported empty. That result does not rule out other developer copies or backups.
- Sibling directory names under `E:\Projects` were inspected. `T-minus-countdown` has separate Git metadata; it is a separate project and was not treated as this app's history. No sibling directory named as a copy of this project was found. Other drives, user backup locations, developer machines, and archives were not searched.
- Updated `.gitignore` excludes local environment/credential paths, common extensionless SSH private-key filenames, `.junie/` planning artifacts, and generated output. Representative ignore/eligibility checks are recorded below.

## Backup verification — COMPLETE (same-computer copy)

Verified without modifying the backup: [Verified same-computer OneDrive-backed backup; exact location retained in private records.] The backup remains 78 files / 806,874 bytes; required project paths are present and readable. This is a same-computer OneDrive-backed copy, not an independent off-device backup. The previously recorded comparison checked 77 non-`.junie` candidate files: none were missing, and four expected differences were found in `.gitignore` and the three baseline/security documents. Since that comparison, this documentation remediation also updated the checklist, contents, security review, and historical report; the backup remains unchanged. No source, application asset, test, package, or application configuration differences were reported in the earlier comparison. The backup also contains the one `.junie` plan file.

## Owner decisions pending

### Other project-history sources

- The owner-confirmed canonical GitHub remote was verified empty; see `GIT-REMOTE-VERIFICATION.md`.
- Other developer clones, alternate remotes, archives, and backups have not necessarily been searched. The owner has not confirmed whether such sources exist or authorized further inspection.
- **Owner acknowledgement: PENDING.** Do not infer that no other project history exists.

### Angular production security advisories

- Angular 19 production advisories remain documented in `SECURITY-REVIEW.md`, `ANGULAR-MIGRATION-PLAN.md`, and `SECURITY-ADVISORY-VERIFICATION.md`. The production audit was not rerun for this review and is not represented as clean.
- Creating a Git baseline would not constitute production-security approval or resolve those advisories. Angular migration and target-version validation remain separate work requiring their own approval.
- **Owner acknowledgement of the documented advisory risk: PENDING.**

### Staging and commit authorization

- Explicit authorization to stage files or create an initial commit has **not** been given. No staging, commit, branch, push, or remote change is authorized by this checklist.

## Pre-stage checklist

- [ ] Owner/team confirms whether any other developer clone, old remote, archive, or backup may contain history; inspect candidates only with owner authorization.
- [x] Verify the existing same-computer OneDrive-backed backup; do not treat it as an external/off-device backup.
- [x] Add and review secret/generated-file ignore rules (see `GIT-SECURITY-REVIEW.md`); representative checks pass.
- [x] Run approved Gitleaks over the backup/baseline candidate set with redaction. No findings were reported in the 78-file candidate backup.
- [x] Triage all 193 full-tree Gitleaks detections; evidence and per-artifact locations are recorded below. This classification does not authorize staging or committing.
- [x] Exclude `.junie/` local planning artifacts from the initial baseline; `.gitignore` now ignores `/.junie/` and `git check-ignore` confirms the Phase 1 plan is excluded.
- [ ] Review every remaining candidate file and the exact `git status --short --untracked-files=all` output before any separately approved staging.
- [x] Run validation under portable Node `22.23.5` (official ZIP SHA-256 verified); record `npm --version`, `npm ls`, unit tests, Playwright, and production build below.
- [ ] Confirm unresolved production Angular advisories are documented and knowingly accepted for the initial baseline; this baseline does not resolve or approve the Angular migration.
- [ ] Obtain explicit approval before any staging, initial commit, remote URL update, or push.

## Checks already executed

| Check | Result | Context |
|---|---|---|
| Runtime and dependency tree | PASS | Portable Node `v22.23.5` and npm `10.9.9`; official Node ZIP SHA-256 verified; `npm ls` exited 0 with no invalid/missing dependencies |
| Unit tests | PASS, 21/21 | `npm test -- --watch=false --browsers=ChromeHeadless`; portable Node `v22.23.5` |
| Playwright E2E | PASS, 4/4 | `npm run e2e`; portable Node `v22.23.5` |
| Production build | PASS | `npm run build`; initial raw bundle 249.06 kB, lazy simulator chunk 257.69 kB; portable Node `v22.23.5` |
| Ignore checks | PASS for checked paths | Extensionless SSH keys, environment/credential samples, `.junie/`, and generated paths are ignored; safe examples and required source/config/test/docs paths remain eligible. See exact checks below. |
| Filename checks | PARTIAL | No `.env*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, or `*.cer` filenames matched; this is not a content scan |
| Content scan | PASS for current candidate; cache detections classified | Gitleaks `8.30.1` rescanned all 77 current Git-eligible files individually after documentation remediation: 0 findings and 0 scan errors. The earlier full-tree scan reported 193 `generic-api-key` detections across 8 ignored `.angular/cache/19.2.27/**` artifacts. Existing evidence classifies all 193 as generated copies of one Angular dependency metadata identifier; Gitleaks supplies no severity. |
| Production audit | NOT rerun | Existing reports document unresolved Angular advisories; do not describe the audit as clean |
| Backup | VERIFIED; comparison snapshot recorded | Verified same-computer OneDrive-backed backup; exact location retained in private records. 78 files / 806,874 bytes, required paths present. Earlier 77-file comparison found four expected differences; this remediation has since updated four documentation files. No new full comparison was run; backup remains unchanged and is not off-device. |
| Git state | PASS for non-mutation requirement | Unborn `main`, `HEAD` absent, no staged changes, remote name `origin`; no branch/remote/commit mutation performed |

Runtime, tests, and build results in this table are previously recorded evidence from Node `22.23.5` / npm `10.9.9`; they were **not rerun** for this documentation review. The active runtime at the last recorded check was Node `26.13.1` / npm `11.20.0`; no tests or build were run under that runtime.

## Ignore verification

- Credential paths verified ignored with `git check-ignore -v --no-index`: extensionless `id_rsa`, `id_dsa`, `id_ecdsa`, `id_ed25519`, `id_xmss`, `id_ecdsa_sk`, `id_ed25519_sk`, `identity`, and `ssh_host_ed25519_key`; `.env`, `.env.local`, `.env.production.local`, `id_rsa.pem`, `tls/server.key`, certificate/keystore examples, `secrets/token.txt`, `credentials/creds.json`, `.aws/credentials`, `.azure/accessTokens.json`, `.ssh/id_ed25519`, `.gcloud/application_default_credentials.json`, `.config/gcloud/credentials.db`, `.docker/config.json`, root `credentials.json`/`auth.json`, `.netrc`, `.pypirc`, `.envrc`, `/.npmrc`, `/.yarnrc.yml`.
- `.junie/plans/delivery-scenario-simulator-phase-1.md` is a local AI-agent plan/working artifact containing session-specific metadata and project readiness instructions, not a maintained product document; `/.junie/` is excluded by default. The plan file is not deleted or changed.
- Generated paths verified ignored: `.angular/cache/19.2.27/sample.pack`, `dist/app.js`, `coverage/lcov.info`, `test-results/run.txt`, and `playwright-report/index.html`.
- Eligibility verified: `.env.example`, `.env.test.example`, `.npmrc.example`, a sample public-key file `id_ed25519.pub`, `src/app/app.component.ts`, `package.json`, `package-lock.json`, Angular/TypeScript config, `e2e/example.spec.ts`, `README.md`, and `public/favicon.ico` did not match ignore rules. `.junie/` is intentionally ignored.
- Rules can exclude real project files when they use credential-like names/extensions or directories; review any such legitimate fixture/config before staging. Example templates are explicitly allowed, but must contain no live credentials.

## Cache finding triage record

The earlier full-tree Gitleaks `8.30.1` scan reported 193 records, all rule `generic-api-key`, in eight ignored Angular cache artifacts. A secure in-memory analysis found one distinct 22-character value repeated in all records; the raw value was neither printed nor saved. Exact-value matching found no occurrence in the then-current 78 Git-eligible project files, but found ten occurrences in three installed Angular 19.2.25 bundle files (`@angular/common` and `@angular/router`); the occurrences are in compiled dependency-injection `token`/`type` metadata (five of each), not application configuration or request credentials. This establishes the cache contents as generated copies of an Angular framework metadata identifier, not a credential. Searches covered 25,392 candidate/dependency files (including all 78 files in that historical inventory; the cache and generated `dist` output were handled separately) with zero read errors. No credential requires rotation based on these findings. Gitleaks assigns no severity. The current 77-file candidate was rescanned after `.junie/` exclusion: 0 findings, 0 errors.

| Cache artifact (under `.angular/cache/19.2.27/`) | Findings | Disposition |
|---|---:|---|
| `babel-webpack/39a36ddbbf3e41127d5f55369dcf459469de3d49376effe892e46bc6b2179fe7.json` | 1 | Line 1; generated copy of Angular metadata identifier |
| `babel-webpack/8ca8530e3f8f071213f53aad765e74998c1ee042f73a0e4343db2e031d808c0e.json` | 3 | Line 1; generated copies of Angular metadata identifier |
| `angular-webpack/041f2cbc00332968f5b25adeadc99f05cebcaa23/0.pack` | 13 | Gitleaks lines 97,771–472,563; 9 distinct reported lines; generated copies |
| `angular-webpack/041f2cbc00332968f5b25adeadc99f05cebcaa23/1.pack` | 39 | Gitleaks lines 127,484–1,605,023; 27 distinct reported lines; generated copies |
| `angular-webpack/13f33c443eb4d002fab7960d0b632e21ecd63ce7/0.pack` | 45 | Gitleaks lines 97,148–2,276,278; 30 distinct reported lines; generated copies |
| `angular-webpack/25e45bf5879b05834681fc6e0a2a78c1e2ac727b/0.pack` | 3 | Gitleaks line 97,977; generated copies |
| `angular-webpack/85d62428177b022c8e12efbbf06137784b196994/0.pack` | 45 | Gitleaks lines 97,739–1,968,235; 30 distinct reported lines; generated copies |
| `angular-webpack/dd2e862f4ce9599bf3cf74664a3db9fc6ed8427a/0.pack` | 44 | Gitleaks lines 91,739–1,969,975; 30 distinct reported lines; generated copies |
| **Total** | **193** | **193 GENERATED COPY OF SOURCE VALUE; 0 confirmed secrets; 0 unresolved** |

Classification totals: **CONFIRMED SECRET 0; CONFIRMED NON-SECRET 0; GENERATED COPY OF SOURCE VALUE 193; UNRESOLVED 0.** The 193 findings are repeated occurrences of one value, not 193 distinct values. Artifact location alone was not used as evidence; the classification rests on exact-value matches to Angular bundle dependency-injection metadata and the absence of that value from the candidate project files. Keep the original scan/report for auditability. It is reasonable to exclude `.angular/cache/` from routine source-candidate scans because it is generated and ignored, while retaining this triage record and periodically scanning the full tree; do not add a Gitleaks allowlist or suppress the rule.

## Git commands — prepared only; do not run without explicit approval

Only after the candidate set is reviewed and the owner separately approves staging, stage explicit project paths (not `git add .` or `git add -A`); this template intentionally omits `.junie/`, dependencies, generated output, and test artifacts. This triage report is not staging or commit approval:

```powershell
Set-Location 'E:\Projects\project-delivery-scenario-simulator'
git status --short --untracked-files=all
git add -- .editorconfig .github .gitignore .nvmrc .vscode `
  ANGULAR-DEPENDENCY-COMPATIBILITY.md ANGULAR-MIGRATION-PLAN.md ANGULAR-MIGRATION-REVIEW.md `
  ARCHITECTURE.md CALCULATION-ASSUMPTIONS.md CALCULATION-VALIDATION.md DEVELOPMENT-GUIDE.md DOMAIN-MODEL.md `
  GIT-BASELINE-REPORT.md GIT-REMOTE-VERIFICATION.md GIT-BASELINE-CHECKLIST.md GIT-BASELINE-CONTENTS.md GIT-SECURITY-REVIEW.md `
  README.md RELEASE-CHECKLIST.md SECURITY-ADVISORY-VERIFICATION.md SECURITY-REVIEW.md TESTING.md `
  angular.json e2e package-lock.json package.json playwright.config.ts public src tsconfig.app.json tsconfig.json tsconfig.spec.json
git diff --cached --check
git diff --cached --stat
git diff --cached
git status --short
```

Review staged content for secrets, unrelated files, generated artifacts, accidental `.junie/` content, and unexpected binary files. If and only if the owner separately approves the initial commit:

```powershell
git commit -m 'chore: establish initial project baseline' --trailer 'Co-authored-by: Junie <junie@jetbrains.com>'
git rev-parse HEAD
git status --short --branch
```

The verified `origin` is already configured, so do not add or replace it in this checkout. Only if a separate fresh repository has no `origin`, and the owner confirms this exact destination, the prepared connection command is:

```powershell
git remote add origin 'https://github.com/sarathmc/project-delivery-scenario-simulator.git'
```

Do not run `git remote set-url` here; the current origin must remain unchanged. After verifying the canonical destination and receiving separate push approval:

```powershell
git remote
git push -u origin main
```

Do not create a migration branch or begin Angular migration until a baseline commit exists, the worktree is clean, security findings are accepted, and migration approval is separately given.

**Final status: TECHNICAL REVIEW COMPLETE — OWNER DECISIONS PENDING.** Candidate inventory is 77 files; ignore protections and `.junie/` exclusion are recorded as verified. The current candidate Gitleaks scan passed after documentation remediation. Runtime evidence remains the previously recorded Node `22.23.5` run and was not rerun for this review. Other-history-source confirmation, acknowledgement of the unresolved Angular production advisories, remaining candidate/status review, and explicit staging/commit authorization remain pending. No staging/commit approval is given.