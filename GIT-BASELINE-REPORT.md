# Git Baseline Discovery Report

**Assessment date:** 2026-12-07  
**Status:** **BLOCKED — MANUAL RECOVERY REQUIRED**  
**Scope:** Read-only repository discovery and baseline protection. No Git metadata, source, dependencies, branches, or commits were changed.

> **HISTORICAL / SUPERSEDED DISCOVERY REPORT — NOT THE AUTHORITY FOR CURRENT READINESS**
>
> This report records the repository discovery state and purpose as assessed on 2026-12-07. Its statements that the remote identity/content was unverified and that `.gitignore` lacked environment, key, credential, and local-secret protections describe that earlier inspection and are not current findings. The owner-confirmed canonical GitHub remote was subsequently verified empty; see `GIT-REMOTE-VERIFICATION.md`. `.gitignore` protections were subsequently updated and representative rules verified; see `GIT-SECURITY-REVIEW.md` and `GIT-BASELINE-CHECKLIST.md`. Preserve the original observations below as historical evidence rather than treating them as current status. The current readiness record is `GIT-BASELINE-CHECKLIST.md`; owner decisions and explicit staging/commit authorization remain pending.

## Repository discovery

- **Actual project directory:** `E:\Projects\project-delivery-scenario-simulator`.
- The requested project directory exists, and `git rev-parse --show-toplevel` identifies it as the Git root. The earlier “not a git repository” result is superseded by this inspection.
- A `.git` **directory** exists in the project root. Git reports a single worktree at this directory; it is not an attached worktree with a separate Git directory.
- No `.git` entry was found in the project’s immediate child directories or in the parent directory. The sibling `E:\Projects\T-minus-countdown` has its own `.git`, but it is a separate project and must not be assumed to contain this application’s history.
- The current metadata is an **unborn/empty repository**, not a repository with usable project history: `git worktree list --porcelain` reports an all-zero `HEAD`, `git show-ref --heads --tags` lists no refs, and the attempted `git rev-parse HEAD` fails because no commit exists.
- Git’s current branch name is `main`. No commit exists on it.
- A remote named `origin` is configured, but its URL was deliberately not displayed. Git reports `origin/main` as gone; no usable fetched tracking branch or local commit was found. The intended remote repository and whether it contains the project history remain unverified.
- The working tree is **not clean**: all listed application and documentation paths are untracked (`??`). This includes `.junie/`, application files, manifests, and migration documents. No files are staged or committed according to the observed status.
- The supplied project root contains `node_modules`, `dist`, and `test-results`; these are present on disk but are not reported as untracked at the root-level status output, consistent with existing ignore rules for dependencies/build/test output.

## `.gitignore` and security precautions

The existing `.gitignore` excludes `dist`, `node_modules`, Angular cache, test results, and common IDE/system files. It does **not** currently exclude `.env` files, private keys, credential files, or common local secret/config files. Before any staging, review and update ignore rules to cover at least:

- `.env`, `.env.*` (allow-list only deliberately safe examples such as `.env.example` if needed).
- Private keys/certificates and credential files, for example `*.pem`, `*.key`, `*.p12`, `*.pfx`, and cloud/local credential files.
- Any project-specific secret/config files discovered during a careful file review.

Never commit API tokens, passwords, signing keys, certificates, personal access tokens, or credential-bearing remote URLs. Do not stage the entire directory blindly; inspect `git status --short --untracked-files=all` and review staged content before the first commit. Continue excluding generated build output, test reports, caches, and installed dependencies.

## Findings and recovery recommendation

This is not evidence that the project was downloaded as a ZIP: a `.git` directory and `origin` configuration exist. However, the checkout currently has no commit history, and the remote’s identity/content has not been verified. Possible explanations include a newly initialized empty repository, lost/replaced Git metadata, or an incorrect remote configuration; the current evidence does not distinguish them.

1. **First**, make a complete backup of the project directory, including hidden files and `.git`, to a separate protected location. Confirm the backup is complete before any recovery attempt. Keep the backup private because it may contain local data or credentials.
2. **Next**, have the repository owner verify the expected canonical remote and whether it contains the project history. Do not infer identity from the name `origin`; do not share credential-bearing URLs.
3. If the canonical repository exists, recover/clone it to a new directory and compare the project contents there. Prefer a fresh clone and a reviewed file-by-file transfer over replacing or rewriting this directory’s history. Do not force-push, reset, overwrite, or delete existing history.
4. If there is no existing canonical history and the owner confirms this is intended to become a new repository, add/confirm secret-safe ignore rules, review files, and create the initial baseline only after explicit user approval. Git initialization is unnecessary here because `.git` already exists; do not run `git init`.

## Migration branch and baseline strategy

Do not begin Angular migration from this state. Once a valid repository/history is confirmed or an approved new baseline is created:

- Record the verified project Git root, branch, baseline commit, Node/npm versions, and manifest/lockfile hashes.
- Require a clean working tree and no unrelated changes before migration work.
- Preserve the verified baseline as a recoverable rollback point.
- Only after separate explicit migration approval, create/use `chore/angular-22-migration`; do not overwrite or delete an existing branch, and do not create commits without approval.

## Exact next commands

These are **not authorization to run Git mutations**. Start with read-only checks after the owner confirms the intended canonical repository. Do not display or paste a remote URL if it contains credentials.

```powershell
Set-Location 'E:\Projects\project-delivery-scenario-simulator'
git rev-parse --show-toplevel
git status --short --branch
git branch -vv
git worktree list --porcelain
git remote
git show-ref --heads --tags
```

After a protected backup and explicit approval to recover/establish repository history, have the owner verify `origin` privately, then fetch and inspect its refs without force operations:

```powershell
git fetch origin
git branch -r
git log --oneline --decorate --all -n 20
```

If the verified canonical repository has history, prefer a fresh clone into a separate directory and reconcile the project files there. If the owner instead explicitly approves a new repository baseline, first update `.gitignore` and review the exact intended files; then stage selectively and inspect the staged diff before any approved commit:

```powershell
git status --short --untracked-files=all
git add <reviewed-paths-only>
git diff --cached --check
git diff --cached --stat
git diff --cached
```

Do not run `git commit` until the user separately approves the initial baseline commit. Migration branch creation and all Angular changes remain blocked until a verified baseline commit and clean worktree exist, followed by separate migration approval.