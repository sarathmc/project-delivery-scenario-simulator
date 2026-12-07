# Git Baseline Security Review

**Assessment date:** 2026-12-08  
**Status:** **77-FILE CANDIDATE SCAN CLEAN; IGNORE RULES VERIFIED; 193 CACHE DETECTIONS CLASSIFIED — DO NOT STAGE WITHOUT APPROVAL**

## Scope and evidence

- Reviewed `.gitignore`, Git status/ignore behavior, project file-path matches for common secret filenames, and presence of common scanner executables.
- Gitleaks `8.30.1` was installed with owner approval from WinGet. The project backup/baseline-candidate scan covered 78 files (806,874 bytes) and reported zero findings; values were configured for full redaction.
- Current candidate is 77 Git-eligible files after excluding `.junie/`; Gitleaks `8.30.1` rescanned all 77 files individually after this documentation remediation with 0 findings and 0 scan errors. Prior full-tree evidence reported 193 `generic-api-key` detections in eight ignored `.angular/cache/19.2.27/**` files. A secure in-memory trace found one repeated value and matched it in three installed Angular 19.2.25 bundles, ten occurrences total, in compiled dependency-injection `token`/`type` metadata. It did not occur in Git-eligible project files. All 193 cache detections remain classified as generated copies of an Angular framework metadata identifier, not credentials; no credential rotation is indicated. The raw value was never printed or saved. Gitleaks assigns no severity.
- Previously recorded runtime validation passed under Node `22.23.5` / npm `10.9.9`: dependency tree, 21 unit tests, 4 Playwright tests, and production build. It was not rerun in the current Node `26.13.1` shell; do not use that runtime for project verification.
- No `.env*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, or `*.cer` filename matched the prior path search. This does not substitute for content scanning.
- The verified backup is a same-computer OneDrive-backed copy [exact location retained in private records], not an external/off-device backup. It was not modified during verification.
- Backup comparison: the 78-file / 806,874-byte copy remains unchanged. The previously recorded comparison found four expected differences limited to `.gitignore` and the three baseline/security Markdown documents; no source, asset, test, package, or application configuration differences were found in that comparison. This documentation remediation has since updated the checklist, contents, security review, and historical report; a new hash comparison was not run.
- The remote name is `origin`; do not print or publish credential-bearing remote configuration. Previous verification found the owner-confirmed canonical GitHub URL had no embedded credentials, but recheck safely before any future remote operation.
- Dependencies, build output, Angular cache, and test reports exist locally and need exclusion from the baseline.

## `.gitignore` remediation and rule impact

Updated `.gitignore` now includes the following exact rule groups; existing `/dist`, `/.angular/cache/`, `/coverage`, `/test-results`, and `/playwright-report` rules cover generated output. `node_modules` and additional compiled output rules remain in place.

| Added rules | Protection | Legitimate-file impact and guard |
|---|---|---|
| `.env`, `.env.*`, `!.env.example`, `!.env.*.example` | Local environment files, while allowing example templates | Could hide checked-in environment-specific fixtures; approved example names are unignored but must contain placeholders only. |
| `/.npmrc`, `!/.npmrc.example`, `/.yarnrc.yml`, `.envrc`, `.netrc`, `.pypirc` | Local package-manager and shell/package registry credentials/configuration | A project may intentionally version package-manager settings; review and use the explicit `.npmrc.example` template if needed. `.yarnrc.yml` is root-scoped. |
| `*.pem`, `*.key`, `*.p8`, `*.p12`, `*.pfx`, `*.crt`, `*.cer`, `*.jks`, `*.keystore` | Private keys, certificates, and signing stores | Could hide legitimate test certificates or fixtures; inspect any such file and only keep public/non-sensitive fixtures through an explicit reviewed policy. |
| `id_rsa`, `id_dsa`, `id_ecdsa`, `id_ed25519`, `id_xmss`, `id_ecdsa_sk`, `id_ed25519_sk`, `identity`, `ssh_host_*_key` | Common extensionless SSH private-key filenames at any directory depth | The patterns match key filenames rather than broad extensions; review any legitimate fixture with these names. Public `.pub` files remain eligible. |
| `secrets/`, `credentials/`, `.aws/`, `.azure/`, `.ssh/`, `.gcloud/`, `.config/gcloud/`, `.docker/config.json` | Common local/cloud credential directories and Docker auth config | Could hide legitimate fixtures/configuration in directories with these names; those should be moved to a clearly non-credential fixture path or explicitly reviewed. |
| `/credentials.json`, `/auth.json` | Common root-level local credential files | Could hide legitimate root fixture files; verify provenance before adding files with these names. |
| `/.angular/cache/`, `/.junie/`, and existing `/dist`, `/coverage`, `/test-results`, `/playwright-report`, `/node_modules` | Generated framework/build/test artifacts and local AI-agent plan/configuration | These paths are generated or local working artifacts, not maintained app source; verify with `git check-ignore` and keep out of the candidate set. |

Representative checks used `git check-ignore -v --no-index`; details and the required-file eligibility list are recorded in `GIT-BASELINE-CHECKLIST.md`. These rules are defense-in-depth, not proof that candidate contents are safe. If a secret was ever committed, ignore rules do not remove it from history; rotate/revoke it and follow incident response.

## Categories to review before baseline

- Environment files, API keys/access tokens, database credentials, private certificates/signing keys, cloud credentials, and credential-bearing URLs.
- Personal information or local machine-specific configuration.
- `node_modules`, `dist`, Angular caches, coverage, Playwright artifacts, logs, and temporary files.
- CI workflow permissions and any configured secret references; secret *names* may be acceptable, but literal secret values are not.
- JSON fixtures, documentation examples, screenshots, and tests for accidentally embedded credentials or personal data.

## Required actions before staging

1. Keep the verified same-computer backup as a recovery copy; obtain off-device protection separately if required by policy. See `GIT-BASELINE-CHECKLIST.md` for verification evidence; its exact location is retained in private records.
2. Keep `.angular/cache` out of Git. The 193 findings have been traced to repeated Angular dependency metadata; retain the scan and triage record, but do not add a broad Gitleaks allowlist or suppress the rule. Re-triage if future findings differ in value, location, or context.
3. Review all candidate files and staged diff. Never use blanket staging before the exclude list and ignore rules are verified.
4. Ensure no `.env`, keys, certificates, credentials, personal data, generated artifacts, or local-only configuration are included.
5. If any real credential is found, stop, exclude it, rotate/revoke it, and obtain security-owner approval before proceeding.

**Conclusion:** Gitleaks `8.30.1` rescanned all 77 Git-eligible candidate files after this documentation remediation with 0 findings and 0 scan errors. Preserve the prior full-tree evidence of 193 cache detections in eight Angular cache artifacts, traced to one repeated Angular dependency-injection metadata identifier in installed Angular bundles and absent from candidate project files. Classification remains 193 **GENERATED COPY OF SOURCE VALUE**, 0 **CONFIRMED SECRET**, 0 **CONFIRMED NON-SECRET**, 0 **UNRESOLVED**. No raw value is retained here; no credential rotation is indicated. The full-tree scan still reports these cache matches, so do not claim a zero-finding full-tree scan. Staging and commits remain subject to separate explicit approval.